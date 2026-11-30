"""Integration tests for public read endpoints (/api/health, /api/grants)."""

from __future__ import annotations

import main

SAMPLE_GRANTS = [
    {
        "id": 1,
        "title": "Amazon Community Resilience Fund",
        "title_pt": "Fundo de Resiliência Comunitária da Amazônia",
        "organization": "Global Greengrants Fund",
        "funder": "Global Greengrants Fund",
        "country": "Brazil",
        "funding_amount": "USD 50,000",
        "deadline": "2026-12-31",
        "description": "Community-led forest protection and mangrove restoration in Brazil.",
        "summary_pt": "Proteção florestal e restauração de manguezais liderada por comunidades no Brasil.",
        "scope": "Community-led forest protection",
        "source_url": "https://www.greengrants.org/",
        "call_status": "rolling",
        "verification_status": "verified_official_source",
        "last_verified_at": "2026-11-30",
        "eligibility_notes": "Organizações de base comunitária com governança local.",
    },
    {
        "id": 2,
        "title": "Small Grants Programme",
        "title_pt": "Programa de Pequenos Projetos (PPP / GEF)",
        "organization": "UNDP",
        "funder": "UNDP",
        "country": "Global",
        "funding_amount": "USD 25,000",
        "deadline": "2027-03-01",
        "description": "Biodiversity and climate adaptation for grassroots NGOs and cooperatives.",
        "summary_pt": "Biodiversidade e adaptação climática para ONGs de base e cooperativas.",
        "scope": "Biodiversity and climate adaptation",
        "source_url": "https://sgp.undp.org/",
        "call_status": "periodic_calls",
        "verification_status": "verified_official_source",
        "last_verified_at": "2026-11-30",
        "eligibility_notes": "ONGs e cooperativas nacionais sem fins lucrativos.",
    },
]


def test_health_reports_all_integrations(client, monkeypatch):
    monkeypatch.setattr(main, "check_db_health", lambda: {"status": "connected", "backend": "stub"})

    response = client.get("/api/health")

    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "ok"
    assert body["service"] == "GrantBridge AI Backend"
    assert set(body["integrations"]) == {"neon_postgresql", "firecrawl_v2", "gemini_ai", "nvoip_v3"}
    assert body["integrations"]["neon_postgresql"] == {"status": "connected", "backend": "stub"}


def test_health_marks_missing_keys_as_not_configured(client, monkeypatch):
    monkeypatch.setattr(main, "check_db_health", lambda: {"status": "connected"})

    integrations = client.get("/api/health").json()["integrations"]

    for name in ("firecrawl_v2", "gemini_ai", "nvoip_v3"):
        assert integrations[name]["configured"] is False
        assert integrations[name]["status"] == "not_configured"
    assert integrations["gemini_ai"]["model"] == "gemini-2.5-flash"


def test_health_marks_present_keys_as_ready(client, monkeypatch):
    monkeypatch.setattr(main, "check_db_health", lambda: {"status": "connected"})
    monkeypatch.setenv("FIRECRAWL_API_KEY", "fc-test")
    monkeypatch.setenv("GEMINI_API_KEY", "gm-test")
    monkeypatch.setenv("NVOIP_API_KEY", "nv-test")

    integrations = client.get("/api/health").json()["integrations"]

    for name in ("firecrawl_v2", "gemini_ai", "nvoip_v3"):
        assert integrations[name] == {**integrations[name], "configured": True, "status": "ready"}


def test_health_sets_security_headers(client, monkeypatch):
    monkeypatch.setattr(main, "check_db_health", lambda: {"status": "connected"})

    response = client.get("/api/health")

    assert response.headers["X-Content-Type-Options"] == "nosniff"
    assert response.headers["X-Frame-Options"] == "DENY"
    assert response.headers["Referrer-Policy"] == "strict-origin-when-cross-origin"


def test_grants_returns_count_and_list(client, monkeypatch):
    monkeypatch.setattr(main, "list_grants", lambda: SAMPLE_GRANTS)

    response = client.get("/api/grants")

    assert response.status_code == 200
    assert response.json() == {"count": 2, "grants": SAMPLE_GRANTS}


def test_grants_empty_database(client, monkeypatch):
    monkeypatch.setattr(main, "list_grants", lambda: [])

    response = client.get("/api/grants")

    assert response.status_code == 200
    assert response.json() == {"count": 0, "grants": []}


def test_grants_database_failure_returns_safe_500(client, monkeypatch):
    def broken():
        raise RuntimeError("connection refused: postgres://user:secret@host/db")

    monkeypatch.setattr(main, "list_grants", broken)

    response = client.get("/api/grants")

    assert response.status_code == 500
    assert response.json() == {"detail": "Erro ao consultar editais no banco de dados."}
    assert "secret" not in response.text


def test_delete_proposal_success(client, monkeypatch):
    monkeypatch.setattr(main, "delete_proposal", lambda pid: pid == 42)

    response = client.delete("/api/proposals/42")

    assert response.status_code == 200
    assert response.json() == {"deleted": True, "id": 42}


def test_delete_proposal_not_found(client, monkeypatch):
    monkeypatch.setattr(main, "delete_proposal", lambda _pid: False)

    response = client.delete("/api/proposals/999")

    assert response.status_code == 404
    assert response.json() == {"detail": "Proposta não encontrada."}


def test_delete_seed_grant_rejected_with_400(client):
    response = client.delete("/api/grants/3")

    assert response.status_code == 400
    assert "protegidos" in response.json()["detail"]


def test_delete_custom_grant_success(client, monkeypatch):
    monkeypatch.setattr(main, "delete_grant", lambda gid: gid == 10)

    response = client.delete("/api/grants/10")

    assert response.status_code == 200
    assert response.json() == {"deleted": True, "id": 10}


def test_delete_custom_grant_not_found(client, monkeypatch):
    monkeypatch.setattr(main, "delete_grant", lambda _gid: False)

    response = client.delete("/api/grants/99")

    assert response.status_code == 404
    assert response.json() == {"detail": "Edital não encontrado."}


def test_update_grant_success(client, monkeypatch):
    updated_mock = {
        **SAMPLE_GRANTS[0],
        "call_status": "open",
        "verification_status": "verified_official_source",
        "last_verified_at": "2026-11-30",
    }
    monkeypatch.setattr(main, "update_grant", lambda gid, payload: updated_mock if gid == 1 else None)

    response = client.put(
        "/api/grants/1",
        json={
            "call_status": "open",
            "verification_status": "verified_official_source",
            "last_verified_at": "2026-11-30",
        },
    )

    assert response.status_code == 200
    assert response.json()["grant"]["call_status"] == "open"
    assert response.json()["grant"]["last_verified_at"] == "2026-11-30"


def test_update_grant_not_found(client, monkeypatch):
    monkeypatch.setattr(main, "update_grant", lambda _gid, _payload: None)

    response = client.put("/api/grants/999", json={"call_status": "closed"})

    assert response.status_code == 404
    assert response.json() == {"detail": "Edital não encontrado."}


def test_update_proposal_status_and_content_success(client, monkeypatch):
    updated_proposal = {
        "id": 12,
        "grant_id": 1,
        "grant_title": "Amazon Community Resilience Fund",
        "grant_organization": "Global Greengrants Fund",
        "organization_name": "Cooperativa Amazônia Viva",
        "ong_profile": "Cooperativa agroextrativista na Amazônia...",
        "match_score": 88,
        "generated_proposal_en": "# 1. Project Title\nUpdated EN Proposal Text",
        "generated_proposal_pt": "# 1. Título do Projeto\nTexto Atualizado PT",
        "proposal_status": "ready_to_submit",
        "analysis_json": "{}",
        "phone_notified": "***-***-1234",
        "notification_status": "skipped",
        "created_at": "2026-11-30T12:00:00Z",
    }
    monkeypatch.setattr(main, "update_proposal", lambda pid, payload: updated_proposal if pid == 12 else None)

    response = client.patch(
        "/api/proposals/12",
        json={
            "proposal_status": "ready_to_submit",
            "generated_proposal_en": "# 1. Project Title\nUpdated EN Proposal Text",
            "generated_proposal_pt": "# 1. Título do Projeto\nTexto Atualizado PT",
        },
    )

    assert response.status_code == 200
    assert response.json()["proposal"]["proposal_status"] == "ready_to_submit"


def test_update_proposal_invalid_status_returns_422(client):
    response = client.patch(
        "/api/proposals/12",
        json={"proposal_status": "invalid_workflow_status"},
    )

    assert response.status_code == 422


def test_match_requires_lgpd_consent_when_phone_is_provided(client, monkeypatch):
    monkeypatch.setattr(main, "list_grants", lambda: SAMPLE_GRANTS)

    response = client.post(
        "/api/match",
        json={
            "organization_name": "Associação Mangue Vivo",
            "ong_profile": "Associação comunitária de restauração de manguezais no litoral do Pará com 120 famílias beneficiadas.",
            "whatsapp_phone": "11999999999",
            "lgpd_consent": False,
        },
    )

    assert response.status_code == 422
    assert "LGPD" in response.json()["detail"]


def test_match_rejects_invalid_brazilian_phone_ddd(client, monkeypatch):
    monkeypatch.setattr(main, "list_grants", lambda: SAMPLE_GRANTS)

    response = client.post(
        "/api/match",
        json={
            "organization_name": "Associação Mangue Vivo",
            "ong_profile": "Associação comunitária de restauração de manguezais no litoral do Pará com 120 famílias beneficiadas.",
            "whatsapp_phone": "0012345678",
            "lgpd_consent": True,
        },
    )

    assert response.status_code == 422
    assert "DDD" in response.json()["detail"] or "Telefone" in response.json()["detail"]


def test_match_returns_explainable_5_criteria_and_14_sections(client, monkeypatch):
    monkeypatch.setattr(main, "list_grants", lambda: SAMPLE_GRANTS)
    monkeypatch.setattr(
        main,
        "insert_proposal",
        lambda payload: {"id": 77, "proposal_status": "draft", "created_at": "2026-11-30T15:00:00Z"},
    )

    response = client.post(
        "/api/match",
        json={
            "organization_name": "Cooperativa Manguezal Vivo",
            "ong_profile": (
                "Organização: Cooperativa Manguezal Vivo. Tipo: Cooperativa comunitária (CNPJ ativo). "
                "Localização: Bragança - PA. Bioma: Amazônia e Manguezais Costeiros. "
                "Problema Ambiental: Degradação de manguezais. Atividades: Replantio de 45 hectares de mangue. "
                "Público Beneficiado: Marisqueiras e pescadores artesanais. Número de Beneficiários: 180 famílias. "
                "Objetivos: Restaurar 45 ha. Resultados: 45.000 mudas. Orçamento Estimado: USD 35,000. "
                "Experiência Anterior: 4 anos de atuação."
            ),
            "whatsapp_phone": "",
            "lgpd_consent": False,
        },
    )

    assert response.status_code == 200
    data = response.json()
    assert data["proposal_id"] == 77
    assert data["organization_name"] == "Cooperativa Manguezal Vivo"
    assert isinstance(data["score_breakdown"], list)
    assert len(data["score_breakdown"]) == 5
    assert sum(item["score"] for item in data["score_breakdown"]) == data["match_score"]
    assert isinstance(data["met_requirements"], list) and len(data["met_requirements"]) >= 1
    assert "## 1. Project Title" in data["generated_proposal_en"]
    assert "## 14. Sustainability Strategy" in data["generated_proposal_en"]
    assert "## 1. Título do Projeto" in data["generated_proposal_pt"]
    assert "## 14. Estratégia de Sustentabilidade" in data["generated_proposal_pt"]



