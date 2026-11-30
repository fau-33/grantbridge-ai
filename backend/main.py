"""GrantBridge AI — FastAPI Backend Entry Point.

Hack Brasil 2026 (Trilha: Meio ambiente & economia verde)
Connects Brazilian grassroots environmental organizations to international climate
grants using Neon PostgreSQL, Firecrawl v2, Google Gemini 2.5 Flash, and Nvoip v3.
"""

from __future__ import annotations

import hmac
import json
import logging
import time
from collections import defaultdict, deque
from contextlib import asynccontextmanager
from typing import Any

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

from config import settings
from db import (
    check_db_health,
    delete_grant,
    delete_proposal,
    init_db,
    insert_grant,
    insert_proposal,
    list_grants,
    list_proposals,
    update_grant,
    update_proposal,
)
from services import (
    ServiceError,
    _normalize_br_phone,
    extract_grant_from_markdown,
    match_and_draft_proposal,
    scrape_with_firecrawl,
    send_nvoip_alert,
    validate_public_url,
)

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger("grantbridge.api")


@asynccontextmanager
async def lifespan(_app: FastAPI):
    """Initialize Neon PostgreSQL tables and seed international climate grants on startup."""
    try:
        info = init_db()
        logger.info("Startup DB init complete: %s", info)
    except Exception:
        logger.exception("Database initialization failed during startup.")
    yield


app = FastAPI(
    title="GrantBridge AI API",
    description="API para conectar ONGs e cooperativas ambientais do Brasil a fundos climáticos internacionais.",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS restricted to approved frontend origins (Vercel + local dev)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "Accept"],
)

_RATE_BUCKETS: dict[str, deque[float]] = defaultdict(deque)


def enforce_rate_limit(
    request: Request,
    bucket: str,
    max_requests: int,
    window_seconds: int = 60,
) -> None:
    """In-memory sliding-window rate limiter per client IP (Render X-Forwarded-For aware)."""
    forwarded = request.headers.get("x-forwarded-for", "")
    client_ip = (forwarded.split(",")[0].strip() if forwarded else None) or (
        request.client.host if request.client else "unknown"
    )
    key = f"{bucket}:{client_ip}"
    now = time.monotonic()
    timestamps = _RATE_BUCKETS[key]
    while timestamps and now - timestamps[0] > window_seconds:
        timestamps.popleft()
    if len(timestamps) >= max_requests:
        raise HTTPException(
            status_code=429,
            detail="Muitas requisições em sequência. Aguarde um minuto e tente novamente.",
        )
    timestamps.append(now)


def _mask_phone(phone: str) -> str:
    """Mask phone numbers before storing or returning proposal history publicly (LGPD/PII guard)."""
    raw = (phone or "").strip()
    if not raw:
        return ""
    if "*" in raw:
        return raw
    digits = "".join(ch for ch in raw if ch.isdigit())
    if len(digits) <= 4:
        return ""
    return f"{digits[:4]}*****{digits[-2:]}"


def enforce_admin_access(request: Request) -> None:
    """Enforce administrative authentication on write/delete routes when ADMIN_API_KEY is configured."""
    expected_key = settings.admin_api_key
    if not expected_key:
        return

    provided_key = (request.headers.get("X-Admin-Api-Key") or "").strip()
    if not provided_key:
        auth_header = (request.headers.get("Authorization") or "").strip()
        if auth_header.lower().startswith("bearer "):
            provided_key = auth_header[7:].strip()

    if not provided_key or not hmac.compare_digest(provided_key, expected_key):
        raise HTTPException(
            status_code=401,
            detail="Credenciais administrativas ausentes ou inválidas para modificar ou excluir registros.",
        )


@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    return response


@app.exception_handler(ServiceError)
async def service_error_handler(_request: Request, exc: ServiceError):
    return JSONResponse(
        status_code=exc.status_code,
        content={"detail": exc.message},
    )


# ---------------------------------------------------------------------------
# Request / Response Schemas
# ---------------------------------------------------------------------------


class IngestUrlRequest(BaseModel):
    url: str = Field(..., min_length=8, max_length=2048, description="URL pública do edital internacional")


class UpdateGrantRequest(BaseModel):
    title: str | None = Field(default=None, max_length=240)
    title_pt: str | None = Field(default=None, max_length=240)
    organization: str | None = Field(default=None, max_length=180)
    country: str | None = Field(default=None, max_length=120)
    funding_amount: str | None = Field(default=None, max_length=120)
    deadline: str | None = Field(default=None, max_length=120)
    call_status: str | None = Field(default=None, max_length=40)
    verification_status: str | None = Field(default=None, max_length=60)
    last_verified_at: str | None = Field(default=None, max_length=40)
    eligibility_notes: str | None = Field(default=None, max_length=800)
    description: str | None = Field(default=None, max_length=1600)
    summary_pt: str | None = Field(default=None, max_length=1600)
    source_url: str | None = Field(default=None, max_length=2048)


class MatchRequest(BaseModel):
    organization_name: str | None = Field(
        default="",
        max_length=180,
        description="Nome opcional da ONG, cooperativa ou associação brasileira",
    )
    ong_profile: str = Field(
        ...,
        min_length=15,
        max_length=4000,
        description="Descrição consolidada do diagnóstico da organização e do projeto ambiental",
    )
    whatsapp_phone: str | None = Field(
        default="",
        max_length=30,
        description="Telefone/WhatsApp opcional com DDD para alerta via Nvoip v3",
    )
    lgpd_consent: bool = Field(
        default=False,
        description="Consentimento explícito LGPD para envio de alerta ao telefone informado",
    )


class UpdateProposalRequest(BaseModel):
    organization_name: str | None = Field(default=None, max_length=180)
    generated_proposal_en: str | None = Field(default=None, min_length=20, max_length=40000)
    generated_proposal_pt: str | None = Field(default=None, max_length=40000)
    proposal_status: str | None = Field(
        default=None,
        max_length=40,
        description="Status da proposta: draft, community_review, ready_to_submit",
    )


# ---------------------------------------------------------------------------
# Endpoints
# ---------------------------------------------------------------------------


@app.get("/api/health")
async def health_check() -> dict[str, Any]:
    """Report live connectivity and configuration status for each integration."""
    db_status = check_db_health()
    return {
        "status": "ok",
        "service": "GrantBridge AI Backend",
        "version": "1.0.0",
        "integrations": {
            "neon_postgresql": db_status,
            "firecrawl_v2": {
                "configured": bool(settings.firecrawl_api_key),
                "status": "ready" if settings.firecrawl_api_key else "not_configured",
            },
            "gemini_ai": {
                "configured": bool(settings.gemini_api_key),
                "model": settings.gemini_model,
                "status": "ready" if settings.gemini_api_key else "not_configured",
            },
            "nvoip_v3": {
                "configured": bool(settings.nvoip_api_key),
                "status": "ready" if settings.nvoip_api_key else "not_configured",
            },
        },
    }


@app.get("/api/grants")
async def get_grants() -> dict[str, Any]:
    """List all international climate grants stored in Neon PostgreSQL."""
    try:
        grants = list_grants()
    except Exception as exc:
        logger.exception("Failed to list grants.")
        raise HTTPException(status_code=500, detail="Erro ao consultar editais no banco de dados.") from exc

    return {
        "count": len(grants),
        "grants": grants,
    }


@app.post("/api/ingest-url", status_code=201)
async def ingest_grant_url(request: Request, payload: IngestUrlRequest) -> dict[str, Any]:
    """Scrape a grant URL live with Firecrawl v2, extract metadata via Gemini, and save to Neon."""
    enforce_rate_limit(request, bucket="ingest-url", max_requests=5, window_seconds=60)
    safe_url = validate_public_url(payload.url)
    markdown = await scrape_with_firecrawl(safe_url)
    extracted = extract_grant_from_markdown(markdown, safe_url)

    try:
        saved_grant = insert_grant(extracted)
    except Exception as exc:
        logger.exception("Failed to save ingested grant.")
        raise HTTPException(status_code=500, detail="Erro ao salvar o edital raspado no banco de dados.") from exc

    return {
        "message": "Edital raspado com sucesso via Firecrawl v2 e indexado no Neon PostgreSQL.",
        "grant": saved_grant,
    }


@app.post("/api/match")
async def match_organization(request: Request, payload: MatchRequest) -> dict[str, Any]:
    """Match a Brazilian NGO profile to the best grant, draft a 14-section English/PT Concept Note, and alert via Nvoip."""
    enforce_rate_limit(request, bucket="match", max_requests=10, window_seconds=60)
    clean_phone = (payload.whatsapp_phone or "").strip()
    if clean_phone and not payload.lgpd_consent:
        raise HTTPException(
            status_code=422,
            detail="Para receber alertas por SMS/WhatsApp, marque o consentimento explícito de tratamento do telefone conforme a LGPD.",
        )

    # SEC-03: Fail-fast Brazilian DDD phone validation BEFORE calling Gemini AI
    normalized_phone = _normalize_br_phone(clean_phone) if clean_phone else ""

    try:
        grants = list_grants()
    except Exception as exc:
        logger.exception("Failed to load grants for matching.")
        raise HTTPException(status_code=500, detail="Erro ao carregar editais para análise.") from exc

    if not grants:
        raise HTTPException(status_code=404, detail="Nenhum edital cadastrado no momento.")

    org_name = (payload.organization_name or "").strip()
    full_profile = payload.ong_profile.strip()
    if org_name and org_name.lower() not in full_profile.lower():
        full_profile = f"Organização: {org_name}\n{full_profile}"

    match_result = match_and_draft_proposal(full_profile, grants)
    selected_grant = next(
        (g for g in grants if g["id"] == match_result["grant_id"]),
        grants[0],
    )

    notification = await send_nvoip_alert(
        phone=normalized_phone,
        grant_title=selected_grant["title"],
        match_score=match_result["match_score"],
        funding_amount=selected_grant["funding_amount"],
    )
    masked_phone = _mask_phone(notification.get("phone", ""))
    notification["phone"] = masked_phone

    analysis_meta = {
        "match_reasoning_pt": match_result.get("match_reasoning_pt", ""),
        "score_breakdown": match_result.get("score_breakdown", []),
        "met_requirements": match_result.get("met_requirements", []),
        "unmet_requirements": match_result.get("unmet_requirements", []),
        "missing_information": match_result.get("missing_information", []),
        "ineligibility_risks": match_result.get("ineligibility_risks", []),
        "alternative_grants": match_result.get("alternative_grants", []),
    }

    try:
        saved_proposal = insert_proposal(
            {
                "organization_name": org_name,
                "ong_profile": payload.ong_profile.strip(),
                "grant_id": selected_grant["id"],
                "match_score": match_result["match_score"],
                "generated_proposal_en": match_result["generated_proposal_en"],
                "generated_proposal_pt": str(match_result.get("generated_proposal_pt") or ""),
                "proposal_status": "draft",
                "analysis_json": json.dumps(analysis_meta, ensure_ascii=False),
                "phone_notified": masked_phone,
                "notification_status": notification["status"],
            }
        )
    except Exception as exc:
        logger.exception("Failed to persist proposal.")
        raise HTTPException(status_code=500, detail="Erro ao salvar proposta gerada no banco de dados.") from exc

    return {
        "proposal_id": saved_proposal["id"],
        "organization_name": org_name,
        "proposal_status": saved_proposal.get("proposal_status", "draft"),
        "match_score": match_result["match_score"],
        "match_reasoning_pt": match_result["match_reasoning_pt"],
        "score_breakdown": analysis_meta["score_breakdown"],
        "met_requirements": analysis_meta["met_requirements"],
        "unmet_requirements": analysis_meta["unmet_requirements"],
        "missing_information": analysis_meta["missing_information"],
        "ineligibility_risks": analysis_meta["ineligibility_risks"],
        "alternative_grants": analysis_meta["alternative_grants"],
        "ai_mode": match_result["ai_mode"],
        "matched_grant": selected_grant,
        "generated_proposal_en": match_result["generated_proposal_en"],
        "generated_proposal_pt": str(match_result.get("generated_proposal_pt") or ""),
        "notification": notification,
        "created_at": saved_proposal["created_at"],
    }


@app.get("/api/proposals")
async def get_proposals(limit: int = 10) -> dict[str, Any]:
    """List recently generated proposals for transparency and demo verification."""
    try:
        proposals = list_proposals(limit=limit)
    except Exception as exc:
        logger.exception("Failed to list proposals.")
        raise HTTPException(status_code=500, detail="Erro ao listar propostas.") from exc
    sanitized = [
        {**proposal, "phone_notified": _mask_phone(str(proposal.get("phone_notified") or ""))}
        for proposal in proposals
    ]
    return {"count": len(sanitized), "proposals": sanitized}


@app.patch("/api/proposals/{proposal_id}")
async def edit_proposal(request: Request, proposal_id: int, payload: UpdateProposalRequest) -> dict[str, Any]:
    """Update a saved proposal's text (EN/PT), organization_name, or workflow status."""
    enforce_rate_limit(request, bucket="update-proposal", max_requests=30, window_seconds=60)
    enforce_admin_access(request)
    updates = payload.model_dump(exclude_none=True)
    if "proposal_status" in updates and updates["proposal_status"] not in (
        "draft",
        "community_review",
        "ready_to_submit",
    ):
        raise HTTPException(status_code=422, detail="Status de proposta inválido.")

    try:
        updated = update_proposal(proposal_id, updates)
    except Exception as exc:
        logger.exception("Failed to update proposal %s.", proposal_id)
        raise HTTPException(status_code=500, detail="Erro ao atualizar proposta no banco de dados.") from exc

    if not updated:
        raise HTTPException(status_code=404, detail="Proposta não encontrada.")

    updated["phone_notified"] = _mask_phone(str(updated.get("phone_notified") or ""))
    return {"proposal": updated}


@app.put("/api/grants/{grant_id}")
async def edit_grant(request: Request, grant_id: int, payload: UpdateGrantRequest) -> dict[str, Any]:
    """Update or re-verify an opportunity in the grants radar."""
    enforce_rate_limit(request, bucket="update-grant", max_requests=20, window_seconds=60)
    enforce_admin_access(request)
    updates = payload.model_dump(exclude_none=True)
    if "source_url" in updates and updates["source_url"]:
        updates["source_url"] = validate_public_url(updates["source_url"])

    try:
        updated = update_grant(grant_id, updates)
    except Exception as exc:
        logger.exception("Failed to update grant %s.", grant_id)
        raise HTTPException(status_code=500, detail="Erro ao atualizar edital no banco de dados.") from exc

    if not updated:
        raise HTTPException(status_code=404, detail="Edital não encontrado.")

    return {"grant": updated}


@app.delete("/api/proposals/{proposal_id}")
async def remove_proposal(request: Request, proposal_id: int) -> dict[str, Any]:
    """Delete a saved proposal by ID from Neon PostgreSQL / local fallback."""
    enforce_rate_limit(request, bucket="delete-proposal", max_requests=20, window_seconds=60)
    enforce_admin_access(request)
    try:
        deleted = delete_proposal(proposal_id)
    except Exception as exc:
        logger.exception("Failed to delete proposal %s.", proposal_id)
        raise HTTPException(status_code=500, detail="Erro ao excluir proposta do banco de dados.") from exc

    if not deleted:
        raise HTTPException(status_code=404, detail="Proposta não encontrada.")

    return {"deleted": True, "id": proposal_id}


@app.delete("/api/grants/{grant_id}")
async def remove_grant(request: Request, grant_id: int) -> dict[str, Any]:
    """Delete a custom user-added grant (id > 6), protecting the 6 seed grants."""
    enforce_rate_limit(request, bucket="delete-grant", max_requests=20, window_seconds=60)
    enforce_admin_access(request)
    if grant_id <= 6:
        raise HTTPException(
            status_code=400,
            detail="Os 6 editais base do radar climático são protegidos e não podem ser excluídos.",
        )

    try:
        deleted = delete_grant(grant_id)
    except Exception as exc:
        logger.exception("Failed to delete grant %s.", grant_id)
        raise HTTPException(status_code=500, detail="Erro ao excluir edital do banco de dados.") from exc

    if not deleted:
        raise HTTPException(status_code=404, detail="Edital não encontrado.")

    return {"deleted": True, "id": grant_id}
