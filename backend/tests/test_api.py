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


def test_match_rejects_invalid_brazilian_phone_ddd_without_calling_gemini(client, monkeypatch):
    def fail_if_called(*_args, **_kwargs):
        raise AssertionError("match_and_draft_proposal must NOT be called when phone DDD is invalid")

    monkeypatch.setattr(main, "match_and_draft_proposal", fail_if_called)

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


def test_match_persists_only_masked_phone_in_database(client, monkeypatch):
    monkeypatch.setattr(main, "list_grants", lambda: SAMPLE_GRANTS)
    captured_payload: dict = {}

    def fake_insert(payload: dict):
        captured_payload.update(payload)
        return {"id": 88, "proposal_status": "draft", "created_at": "2026-11-30T16:00:00Z"}

    monkeypatch.setattr(main, "insert_proposal", fake_insert)

    response = client.post(
        "/api/match",
        json={
            "organization_name": "Associação Mangue Vivo",
            "ong_profile": "Associação comunitária de restauração de manguezais no litoral do Pará com 120 famílias beneficiadas.",
            "whatsapp_phone": "71992068034",
            "lgpd_consent": True,
        },
    )

    assert response.status_code == 200
    assert captured_payload["phone_notified"] == "5571*****34"
    assert "9920680" not in captured_payload["phone_notified"]
    assert response.json()["notification"]["phone"] == "5571*****34"


def test_admin_api_key_blocks_unauthenticated_edit_and_delete(client, monkeypatch):
    monkeypatch.setenv("ADMIN_API_KEY", "secret-admin-audit-key")
    monkeypatch.setattr(main, "delete_proposal", lambda pid: True)
    monkeypatch.setattr(main, "update_grant", lambda gid, payload: SAMPLE_GRANTS[0])

    # 1. Unauthenticated DELETE -> 401
    res_unauth_del = client.delete("/api/proposals/42")
    assert res_unauth_del.status_code == 401

    # 2. Invalid key PATCH -> 401
    res_bad_key = client.patch(
        "/api/proposals/42",
        headers={"X-Admin-Api-Key": "wrong-key"},
        json={"proposal_status": "ready_to_submit"},
    )
    assert res_bad_key.status_code == 401

    # 3. Valid key PUT / DELETE -> 200
    res_valid_put = client.put(
        "/api/grants/1",
        headers={"X-Admin-Api-Key": "secret-admin-audit-key"},
        json={"call_status": "open"},
    )
    assert res_valid_put.status_code == 200

    res_valid_del = client.delete(
        "/api/proposals/42",
        headers={"Authorization": "Bearer secret-admin-audit-key"},
    )
    assert res_valid_del.status_code == 200


def test_fallback_avoids_high_minimum_grant_for_small_budget():
    import services

    grants_with_high_floor = [
        {
            "id": 6,
            "title": "Marine Protected Areas & Coastal Livelihoods Grant",
            "title_pt": "Programa para Áreas Marinhas Protegidas",
            "organization": "Blue Action Fund",
            "country": "Germany",
            "funding_amount": "€200,000 – €1,500,000",
            "deadline": "Chamadas Periódicas",
            "description": "Coastal and mangrove restoration for large NGOs.",
            "eligibility_notes": "Exige orçamentos acima de 200 mil euros.",
        },
        {
            "id": 1,
            "title": "Grassroots Environmental Justice & Coastal Resilience Grant",
            "title_pt": "Programa de Justiça Ambiental Comunitária e Resiliência Costeira",
            "organization": "Global Greengrants Fund",
            "country": "United States",
            "funding_amount": "US$ 5,000 – US$ 25,000",
            "deadline": "Fluxo Contínuo",
            "description": "Direct funding for grassroots coastal and mangrove community groups.",
            "eligibility_notes": "Associações comunitárias locais.",
        },
    ]

    small_org_profile = (
        "Associação comunitária de mulheres marisqueiras no Pará atuando com replantio de mangue. "
        "Beneficiários: 120 famílias. Orçamento Estimado: USD 20,000. Experiência: 3 anos de CNPJ."
    )
    res = services._heuristic_fallback_match(small_org_profile, grants_with_high_floor)

    assert res["grant_id"] == 1
    assert sum(c["score"] for c in res["score_breakdown"]) == res["match_score"]


def test_sqlite_health_and_update_proposal_returns_grant_metadata(monkeypatch, tmp_path):
    import db
    from pathlib import Path

    test_sqlite = Path(tmp_path) / "test_audit.db"
    monkeypatch.setattr(db, "_is_postgres_configured", lambda: False)
    monkeypatch.setattr(db, "_SQLITE_PATH", test_sqlite)

    db.init_db()
    health = db.check_db_health()
    assert health["connected"] is True
    assert health["provider"] == "sqlite_local"
    assert health["grants_count"] == 6

    created = db.insert_proposal(
        {
            "organization_name": "Associação Teste SQLite",
            "ong_profile": "Perfil de teste para validar JOIN no update_proposal.",
            "grant_id": 1,
            "match_score": 91,
            "generated_proposal_en": "# 1. Project Title\nOriginal EN",
            "generated_proposal_pt": "# 1. Título do Projeto\nOriginal PT",
            "proposal_status": "draft",
            "analysis_json": "{}",
            "phone_notified": "5571992068034",
            "notification_status": "skipped",
        }
    )

    # Re-run init_db() to verify historical unmasked phones get masked idempotently
    db.init_db()

    updated = db.update_proposal(
        created["id"],
        {"proposal_status": "ready_to_submit"},
    )
    assert updated is not None
    assert updated["proposal_status"] == "ready_to_submit"
    assert updated["grant_title"] is not None and len(updated["grant_title"]) > 3
    assert updated["grant_organization"] == "Global Greengrants Fund"
    assert updated["phone_notified"] == "5571*****34"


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



