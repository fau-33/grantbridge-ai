"""Database layer for GrantBridge AI.

Primary backend: Neon Serverless PostgreSQL (via psycopg 3 with SSL).
Fallback backend: Local ephemeral SQLite ONLY when DATABASE_URL is unset so
local smoke tests can still exercise the API while /api/health transparently
reports Neon DB as not configured.
"""

from __future__ import annotations

import logging
import sqlite3
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path
from typing import Any
from urllib.parse import parse_qsl, urlencode, urlparse, urlunparse

import psycopg
from psycopg.rows import dict_row

from config import settings
from seed_data import SEED_GRANTS

logger = logging.getLogger("grantbridge.db")

_SQLITE_PATH = Path(__file__).resolve().parent / ".local_fallback.db"


def _ensure_sslmode(url: str) -> str:
    """Guarantee sslmode=require for Neon PostgreSQL connections."""
    parsed = urlparse(url)
    query = dict(parse_qsl(parsed.query, keep_blank_values=True))
    if "sslmode" not in query:
        query["sslmode"] = "require"
    return urlunparse(parsed._replace(query=urlencode(query)))


def _is_postgres_configured() -> bool:
    return bool(settings.database_url)


@contextmanager
def _pg_connection():
    conn_str = _ensure_sslmode(settings.database_url)
    with psycopg.connect(conn_str, row_factory=dict_row, connect_timeout=10) as conn:
        yield conn


@contextmanager
def _sqlite_connection():
    conn = sqlite3.connect(_SQLITE_PATH)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()


def _serialize_row(row: dict[str, Any]) -> dict[str, Any]:
    out: dict[str, Any] = {}
    for k, v in row.items():
        if isinstance(v, datetime):
            out[k] = v.isoformat()
        else:
            out[k] = v
    return out


def init_db() -> dict[str, Any]:
    """Create grants and proposals tables and seed 6 real grants if empty."""
    if _is_postgres_configured():
        with _pg_connection() as conn:
            with conn.cursor() as cur:
                cur.execute(
                    """
                    CREATE TABLE IF NOT EXISTS grants (
                        id SERIAL PRIMARY KEY,
                        title TEXT NOT NULL,
                        title_pt TEXT NOT NULL DEFAULT '',
                        organization TEXT NOT NULL,
                        country TEXT NOT NULL,
                        funding_amount TEXT NOT NULL,
                        deadline TEXT NOT NULL,
                        call_status TEXT NOT NULL DEFAULT 'rolling',
                        verification_status TEXT NOT NULL DEFAULT 'verified_official_source',
                        last_verified_at TEXT NOT NULL DEFAULT '',
                        eligibility_notes TEXT NOT NULL DEFAULT '',
                        description TEXT NOT NULL,
                        summary_pt TEXT NOT NULL DEFAULT '',
                        source_url TEXT NOT NULL,
                        raw_markdown TEXT DEFAULT '',
                        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
                    );
                    """
                )
                for col_ddl in (
                    "ALTER TABLE grants ADD COLUMN IF NOT EXISTS title_pt TEXT NOT NULL DEFAULT '';",
                    "ALTER TABLE grants ADD COLUMN IF NOT EXISTS summary_pt TEXT NOT NULL DEFAULT '';",
                    "ALTER TABLE grants ADD COLUMN IF NOT EXISTS call_status TEXT NOT NULL DEFAULT 'rolling';",
                    "ALTER TABLE grants ADD COLUMN IF NOT EXISTS verification_status TEXT NOT NULL DEFAULT 'verified_official_source';",
                    "ALTER TABLE grants ADD COLUMN IF NOT EXISTS last_verified_at TEXT NOT NULL DEFAULT '';",
                    "ALTER TABLE grants ADD COLUMN IF NOT EXISTS eligibility_notes TEXT NOT NULL DEFAULT '';",
                ):
                    cur.execute(col_ddl)
                cur.execute(
                    """
                    CREATE TABLE IF NOT EXISTS proposals (
                        id SERIAL PRIMARY KEY,
                        organization_name TEXT NOT NULL DEFAULT '',
                        ong_profile TEXT NOT NULL,
                        grant_id INTEGER REFERENCES grants(id) ON DELETE SET NULL,
                        match_score INTEGER NOT NULL CHECK (match_score >= 0 AND match_score <= 100),
                        generated_proposal_en TEXT NOT NULL,
                        generated_proposal_pt TEXT NOT NULL DEFAULT '',
                        proposal_status TEXT NOT NULL DEFAULT 'draft',
                        analysis_json TEXT NOT NULL DEFAULT '{}',
                        phone_notified TEXT DEFAULT '',
                        notification_status TEXT NOT NULL DEFAULT 'skipped',
                        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
                    );
                    """
                )
                for prop_ddl in (
                    "ALTER TABLE proposals ADD COLUMN IF NOT EXISTS organization_name TEXT NOT NULL DEFAULT '';",
                    "ALTER TABLE proposals ADD COLUMN IF NOT EXISTS generated_proposal_pt TEXT NOT NULL DEFAULT '';",
                    "ALTER TABLE proposals ADD COLUMN IF NOT EXISTS proposal_status TEXT NOT NULL DEFAULT 'draft';",
                    "ALTER TABLE proposals ADD COLUMN IF NOT EXISTS analysis_json TEXT NOT NULL DEFAULT '{}';",
                ):
                    cur.execute(prop_ddl)
                cur.execute("SELECT COUNT(*) AS count FROM grants;")
                row = cur.fetchone()
                count = row["count"] if row else 0
                seeded = 0
                if count == 0:
                    for g in SEED_GRANTS:
                        cur.execute(
                            """
                            INSERT INTO grants (
                                title, title_pt, organization, country, funding_amount,
                                deadline, call_status, verification_status, last_verified_at,
                                eligibility_notes, description, summary_pt, source_url, raw_markdown
                            )
                            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s);
                            """,
                            (
                                g["title"],
                                g.get("title_pt", ""),
                                g["organization"],
                                g["country"],
                                g["funding_amount"],
                                g["deadline"],
                                g.get("call_status", "rolling"),
                                g.get("verification_status", "verified_official_source"),
                                g.get("last_verified_at", "2026-11-30"),
                                g.get("eligibility_notes", ""),
                                g["description"],
                                g.get("summary_pt", ""),
                                g["source_url"],
                                g["raw_markdown"],
                            ),
                        )
                        seeded += 1
                else:
                    for g in SEED_GRANTS:
                        cur.execute(
                            """
                            UPDATE grants
                            SET source_url = %s,
                                title_pt = %s,
                                summary_pt = %s,
                                deadline = %s,
                                call_status = %s,
                                verification_status = %s,
                                last_verified_at = %s,
                                eligibility_notes = %s
                            WHERE organization = %s;
                            """,
                            (
                                g["source_url"],
                                g.get("title_pt", ""),
                                g.get("summary_pt", ""),
                                g["deadline"],
                                g.get("call_status", "rolling"),
                                g.get("verification_status", "verified_official_source"),
                                g.get("last_verified_at", "2026-11-30"),
                                g.get("eligibility_notes", ""),
                                g["organization"],
                            ),
                        )
            conn.commit()
        logger.info("Neon PostgreSQL initialized (seeded=%d).", seeded)
        return {"provider": "neon_postgresql", "seeded": seeded}

    # Local SQLite fallback when DATABASE_URL is not configured
    with _sqlite_connection() as conn:
        cur = conn.cursor()
        cur.execute(
            """
            CREATE TABLE IF NOT EXISTS grants (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                title_pt TEXT NOT NULL DEFAULT '',
                organization TEXT NOT NULL,
                country TEXT NOT NULL,
                funding_amount TEXT NOT NULL,
                deadline TEXT NOT NULL,
                call_status TEXT NOT NULL DEFAULT 'rolling',
                verification_status TEXT NOT NULL DEFAULT 'verified_official_source',
                last_verified_at TEXT NOT NULL DEFAULT '',
                eligibility_notes TEXT NOT NULL DEFAULT '',
                description TEXT NOT NULL,
                summary_pt TEXT NOT NULL DEFAULT '',
                source_url TEXT NOT NULL,
                raw_markdown TEXT DEFAULT '',
                created_at TEXT NOT NULL
            );
            """
        )
        existing_cols = {
            row[1] for row in cur.execute("PRAGMA table_info(grants);").fetchall()
        }
        for col_name, col_def in (
            ("title_pt", "TEXT NOT NULL DEFAULT ''"),
            ("summary_pt", "TEXT NOT NULL DEFAULT ''"),
            ("call_status", "TEXT NOT NULL DEFAULT 'rolling'"),
            ("verification_status", "TEXT NOT NULL DEFAULT 'verified_official_source'"),
            ("last_verified_at", "TEXT NOT NULL DEFAULT ''"),
            ("eligibility_notes", "TEXT NOT NULL DEFAULT ''"),
        ):
            if col_name not in existing_cols:
                cur.execute(f"ALTER TABLE grants ADD COLUMN {col_name} {col_def};")
        cur.execute(
            """
            CREATE TABLE IF NOT EXISTS proposals (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                organization_name TEXT NOT NULL DEFAULT '',
                ong_profile TEXT NOT NULL,
                grant_id INTEGER REFERENCES grants(id) ON DELETE SET NULL,
                match_score INTEGER NOT NULL,
                generated_proposal_en TEXT NOT NULL,
                generated_proposal_pt TEXT NOT NULL DEFAULT '',
                proposal_status TEXT NOT NULL DEFAULT 'draft',
                analysis_json TEXT NOT NULL DEFAULT '{}',
                phone_notified TEXT DEFAULT '',
                notification_status TEXT NOT NULL DEFAULT 'skipped',
                created_at TEXT NOT NULL
            );
            """
        )
        existing_prop_cols = {
            row[1] for row in cur.execute("PRAGMA table_info(proposals);").fetchall()
        }
        for col_name, col_def in (
            ("organization_name", "TEXT NOT NULL DEFAULT ''"),
            ("generated_proposal_pt", "TEXT NOT NULL DEFAULT ''"),
            ("proposal_status", "TEXT NOT NULL DEFAULT 'draft'"),
            ("analysis_json", "TEXT NOT NULL DEFAULT '{}'"),
        ):
            if col_name not in existing_prop_cols:
                cur.execute(f"ALTER TABLE proposals ADD COLUMN {col_name} {col_def};")
        count = cur.execute("SELECT COUNT(*) FROM grants;").fetchone()[0]
        seeded = 0
        if count == 0:
            now = datetime.now(timezone.utc).isoformat()
            for g in SEED_GRANTS:
                cur.execute(
                    """
                    INSERT INTO grants (
                        title, title_pt, organization, country, funding_amount,
                        deadline, call_status, verification_status, last_verified_at,
                        eligibility_notes, description, summary_pt, source_url, raw_markdown, created_at
                    )
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
                    """,
                    (
                        g["title"],
                        g.get("title_pt", ""),
                        g["organization"],
                        g["country"],
                        g["funding_amount"],
                        g["deadline"],
                        g.get("call_status", "rolling"),
                        g.get("verification_status", "verified_official_source"),
                        g.get("last_verified_at", "2026-11-30"),
                        g.get("eligibility_notes", ""),
                        g["description"],
                        g.get("summary_pt", ""),
                        g["source_url"],
                        g["raw_markdown"],
                        now,
                    ),
                )
                seeded += 1
        else:
            for g in SEED_GRANTS:
                cur.execute(
                    """
                    UPDATE grants
                    SET source_url = ?,
                        title_pt = ?,
                        summary_pt = ?,
                        deadline = ?,
                        call_status = ?,
                        verification_status = ?,
                        last_verified_at = ?,
                        eligibility_notes = ?
                    WHERE organization = ?;
                    """,
                    (
                        g["source_url"],
                        g.get("title_pt", ""),
                        g.get("summary_pt", ""),
                        g["deadline"],
                        g.get("call_status", "rolling"),
                        g.get("verification_status", "verified_official_source"),
                        g.get("last_verified_at", "2026-11-30"),
                        g.get("eligibility_notes", ""),
                        g["organization"],
                    ),
                )
    logger.warning(
        "DATABASE_URL not set; running with local SQLite fallback (seeded=%d).",
        seeded,
    )
    return {"provider": "sqlite_local_fallback", "seeded": seeded}


def check_db_health() -> dict[str, Any]:
    if not _is_postgres_configured():
        return {
            "connected": False,
            "provider": "sqlite_local_fallback",
            "status": "not_configured",
            "detail": "DATABASE_URL is not set; using local SQLite fallback.",
        }
    try:
        with _pg_connection() as conn:
            with conn.cursor() as cur:
                cur.execute("SELECT COUNT(*) AS count FROM grants;")
                grants_count = cur.fetchone()["count"]
        return {
            "connected": True,
            "provider": "neon_postgresql",
            "status": "ok",
            "grants_count": grants_count,
        }
    except Exception:
        logger.exception("Neon PostgreSQL health check failed.")
        return {
            "connected": False,
            "provider": "neon_postgresql",
            "status": "error",
            "detail": "Unable to reach Neon PostgreSQL database.",
        }


def list_grants() -> list[dict[str, Any]]:
    query = """
        SELECT id, title, COALESCE(title_pt, '') AS title_pt,
               organization, country, funding_amount,
               deadline,
               COALESCE(NULLIF(call_status, ''), 'rolling') AS call_status,
               COALESCE(NULLIF(verification_status, ''), 'verified_official_source') AS verification_status,
               COALESCE(NULLIF(last_verified_at, ''), '2026-11-30') AS last_verified_at,
               COALESCE(eligibility_notes, '') AS eligibility_notes,
               description, COALESCE(summary_pt, '') AS summary_pt,
               source_url, created_at
        FROM grants
        ORDER BY created_at DESC, id DESC;
    """
    if _is_postgres_configured():
        with _pg_connection() as conn:
            with conn.cursor() as cur:
                cur.execute(query)
                rows = cur.fetchall()
        return [_serialize_row(dict(r)) for r in rows]

    with _sqlite_connection() as conn:
        rows = conn.execute(query).fetchall()
    return [_serialize_row(dict(r)) for r in rows]


def insert_grant(grant: dict[str, Any]) -> dict[str, Any]:
    today_str = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    if _is_postgres_configured():
        with _pg_connection() as conn:
            with conn.cursor() as cur:
                cur.execute(
                    """
                    INSERT INTO grants (
                        title, title_pt, organization, country, funding_amount,
                        deadline, call_status, verification_status, last_verified_at,
                        eligibility_notes, description, summary_pt, source_url, raw_markdown
                    )
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                    RETURNING id, title, COALESCE(title_pt, '') AS title_pt,
                              organization, country, funding_amount,
                              deadline,
                              COALESCE(NULLIF(call_status, ''), 'rolling') AS call_status,
                              COALESCE(NULLIF(verification_status, ''), 'firecrawl_extracted') AS verification_status,
                              COALESCE(NULLIF(last_verified_at, ''), %s) AS last_verified_at,
                              COALESCE(eligibility_notes, '') AS eligibility_notes,
                              description, COALESCE(summary_pt, '') AS summary_pt,
                              source_url, created_at;
                    """,
                    (
                        grant["title"],
                        grant.get("title_pt", ""),
                        grant["organization"],
                        grant["country"],
                        grant["funding_amount"],
                        grant["deadline"],
                        grant.get("call_status", "rolling"),
                        grant.get("verification_status", "firecrawl_extracted"),
                        grant.get("last_verified_at", today_str),
                        grant.get("eligibility_notes", ""),
                        grant["description"],
                        grant.get("summary_pt", ""),
                        grant["source_url"],
                        grant.get("raw_markdown", ""),
                        today_str,
                    ),
                )
                row = cur.fetchone()
            conn.commit()
        return _serialize_row(dict(row))

    now = datetime.now(timezone.utc).isoformat()
    with _sqlite_connection() as conn:
        cur = conn.cursor()
        cur.execute(
            """
            INSERT INTO grants (
                title, title_pt, organization, country, funding_amount,
                deadline, call_status, verification_status, last_verified_at,
                eligibility_notes, description, summary_pt, source_url, raw_markdown, created_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
            """,
            (
                grant["title"],
                grant.get("title_pt", ""),
                grant["organization"],
                grant["country"],
                grant["funding_amount"],
                grant["deadline"],
                grant.get("call_status", "rolling"),
                grant.get("verification_status", "firecrawl_extracted"),
                grant.get("last_verified_at", today_str),
                grant.get("eligibility_notes", ""),
                grant["description"],
                grant.get("summary_pt", ""),
                grant["source_url"],
                grant.get("raw_markdown", ""),
                now,
            ),
        )
        new_id = cur.lastrowid
        row = cur.execute(
            """
            SELECT id, title, COALESCE(title_pt, '') AS title_pt,
                   organization, country, funding_amount,
                   deadline,
                   COALESCE(NULLIF(call_status, ''), 'rolling') AS call_status,
                   COALESCE(NULLIF(verification_status, ''), 'firecrawl_extracted') AS verification_status,
                   COALESCE(NULLIF(last_verified_at, ''), ?) AS last_verified_at,
                   COALESCE(eligibility_notes, '') AS eligibility_notes,
                   description, COALESCE(summary_pt, '') AS summary_pt,
                   source_url, created_at
            FROM grants WHERE id = ?;
            """,
            (today_str, new_id),
        ).fetchone()
    return _serialize_row(dict(row))


def update_grant(grant_id: int, updates: dict[str, Any]) -> dict[str, Any] | None:
    """Update an existing grant's fields and refresh last_verified_at."""
    today_str = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    allowed_fields = (
        "title",
        "title_pt",
        "organization",
        "country",
        "funding_amount",
        "deadline",
        "call_status",
        "verification_status",
        "last_verified_at",
        "eligibility_notes",
        "description",
        "summary_pt",
        "source_url",
    )
    payload = {k: v for k, v in updates.items() if k in allowed_fields and v is not None}
    if "last_verified_at" not in payload:
        payload["last_verified_at"] = today_str

    if not payload:
        return None

    if _is_postgres_configured():
        set_clauses = ", ".join(f"{col} = %s" for col in payload)
        values = list(payload.values()) + [grant_id]
        with _pg_connection() as conn:
            with conn.cursor() as cur:
                cur.execute(
                    f"""
                    UPDATE grants
                    SET {set_clauses}
                    WHERE id = %s
                    RETURNING id, title, COALESCE(title_pt, '') AS title_pt,
                              organization, country, funding_amount,
                              deadline,
                              COALESCE(NULLIF(call_status, ''), 'rolling') AS call_status,
                              COALESCE(NULLIF(verification_status, ''), 'verified_official_source') AS verification_status,
                              COALESCE(NULLIF(last_verified_at, ''), '2026-11-30') AS last_verified_at,
                              COALESCE(eligibility_notes, '') AS eligibility_notes,
                              description, COALESCE(summary_pt, '') AS summary_pt,
                              source_url, created_at;
                    """,
                    tuple(values),
                )
                row = cur.fetchone()
            conn.commit()
        return _serialize_row(dict(row)) if row else None

    set_clauses = ", ".join(f"{col} = ?" for col in payload)
    values = list(payload.values()) + [grant_id]
    with _sqlite_connection() as conn:
        cur = conn.cursor()
        cur.execute(f"UPDATE grants SET {set_clauses} WHERE id = ?;", tuple(values))
        if cur.rowcount == 0:
            return None
        row = cur.execute(
            """
            SELECT id, title, COALESCE(title_pt, '') AS title_pt,
                   organization, country, funding_amount,
                   deadline,
                   COALESCE(NULLIF(call_status, ''), 'rolling') AS call_status,
                   COALESCE(NULLIF(verification_status, ''), 'verified_official_source') AS verification_status,
                   COALESCE(NULLIF(last_verified_at, ''), '2026-11-30') AS last_verified_at,
                   COALESCE(eligibility_notes, '') AS eligibility_notes,
                   description, COALESCE(summary_pt, '') AS summary_pt,
                   source_url, created_at
            FROM grants WHERE id = ?;
            """,
            (grant_id,),
        ).fetchone()
    return _serialize_row(dict(row)) if row else None


def delete_grant(grant_id: int) -> bool:
    """Delete a custom user-ingested grant by id (id > 6).

    Returns True if a row was deleted, or False if the id was not found.
    """
    if _is_postgres_configured():
        with _pg_connection() as conn:
            with conn.cursor() as cur:
                cur.execute(
                    "DELETE FROM grants WHERE id = %s RETURNING id;",
                    (grant_id,),
                )
                deleted = cur.fetchone() is not None
            conn.commit()
        return deleted

    with _sqlite_connection() as conn:
        cur = conn.cursor()
        cur.execute("DELETE FROM grants WHERE id = ?;", (grant_id,))
        deleted = cur.rowcount > 0
    return deleted


def insert_proposal(proposal: dict[str, Any]) -> dict[str, Any]:
    if _is_postgres_configured():
        with _pg_connection() as conn:
            with conn.cursor() as cur:
                cur.execute(
                    """
                    INSERT INTO proposals (
                        organization_name, ong_profile, grant_id, match_score,
                        generated_proposal_en, generated_proposal_pt,
                        proposal_status, analysis_json,
                        phone_notified, notification_status
                    )
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                    RETURNING id, COALESCE(organization_name, '') AS organization_name,
                              ong_profile, grant_id, match_score,
                              generated_proposal_en,
                              COALESCE(generated_proposal_pt, '') AS generated_proposal_pt,
                              COALESCE(NULLIF(proposal_status, ''), 'draft') AS proposal_status,
                              COALESCE(NULLIF(analysis_json, ''), '{{}}') AS analysis_json,
                              phone_notified, notification_status, created_at;
                    """,
                    (
                        proposal.get("organization_name", ""),
                        proposal["ong_profile"],
                        proposal["grant_id"],
                        proposal["match_score"],
                        proposal["generated_proposal_en"],
                        proposal.get("generated_proposal_pt", ""),
                        proposal.get("proposal_status", "draft"),
                        proposal.get("analysis_json", "{}"),
                        proposal.get("phone_notified", ""),
                        proposal.get("notification_status", "skipped"),
                    ),
                )
                row = cur.fetchone()
            conn.commit()
        return _serialize_row(dict(row))

    now = datetime.now(timezone.utc).isoformat()
    with _sqlite_connection() as conn:
        cur = conn.cursor()
        cur.execute(
            """
            INSERT INTO proposals (
                organization_name, ong_profile, grant_id, match_score,
                generated_proposal_en, generated_proposal_pt,
                proposal_status, analysis_json,
                phone_notified, notification_status, created_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
            """,
            (
                proposal.get("organization_name", ""),
                proposal["ong_profile"],
                proposal["grant_id"],
                proposal["match_score"],
                proposal["generated_proposal_en"],
                proposal.get("generated_proposal_pt", ""),
                proposal.get("proposal_status", "draft"),
                proposal.get("analysis_json", "{}"),
                proposal.get("phone_notified", ""),
                proposal.get("notification_status", "skipped"),
                now,
            ),
        )
        new_id = cur.lastrowid
        row = cur.execute(
            """
            SELECT id, COALESCE(organization_name, '') AS organization_name,
                   ong_profile, grant_id, match_score,
                   generated_proposal_en,
                   COALESCE(generated_proposal_pt, '') AS generated_proposal_pt,
                   COALESCE(NULLIF(proposal_status, ''), 'draft') AS proposal_status,
                   COALESCE(NULLIF(analysis_json, ''), '{}') AS analysis_json,
                   phone_notified, notification_status, created_at
            FROM proposals WHERE id = ?;
            """,
            (new_id,),
        ).fetchone()
    return _serialize_row(dict(row))


def list_proposals(limit: int = 20) -> list[dict[str, Any]]:
    limit = max(1, min(limit, 100))
    if _is_postgres_configured():
        with _pg_connection() as conn:
            with conn.cursor() as cur:
                cur.execute(
                    """
                    SELECT p.id,
                           COALESCE(p.organization_name, '') AS organization_name,
                           p.ong_profile, p.grant_id, p.match_score,
                           p.generated_proposal_en,
                           COALESCE(p.generated_proposal_pt, '') AS generated_proposal_pt,
                           COALESCE(NULLIF(p.proposal_status, ''), 'draft') AS proposal_status,
                           COALESCE(NULLIF(p.analysis_json, ''), '{}') AS analysis_json,
                           p.phone_notified, p.notification_status, p.created_at,
                           g.title AS grant_title, g.organization AS grant_organization
                    FROM proposals p
                    LEFT JOIN grants g ON g.id = p.grant_id
                    ORDER BY p.created_at DESC, p.id DESC
                    LIMIT %s;
                    """,
                    (limit,),
                )
                rows = cur.fetchall()
        return [_serialize_row(dict(r)) for r in rows]

    with _sqlite_connection() as conn:
        rows = conn.execute(
            """
            SELECT p.id,
                   COALESCE(p.organization_name, '') AS organization_name,
                   p.ong_profile, p.grant_id, p.match_score,
                   p.generated_proposal_en,
                   COALESCE(p.generated_proposal_pt, '') AS generated_proposal_pt,
                   COALESCE(NULLIF(p.proposal_status, ''), 'draft') AS proposal_status,
                   COALESCE(NULLIF(p.analysis_json, ''), '{}') AS analysis_json,
                   p.phone_notified, p.notification_status, p.created_at,
                   g.title AS grant_title, g.organization AS grant_organization
            FROM proposals p
            LEFT JOIN grants g ON g.id = p.grant_id
            ORDER BY p.created_at DESC, p.id DESC
            LIMIT ?;
            """,
            (limit,),
        ).fetchall()
    return [_serialize_row(dict(r)) for r in rows]


def update_proposal(proposal_id: int, updates: dict[str, Any]) -> dict[str, Any] | None:
    """Update a saved proposal's text (EN/PT), organization_name, or proposal_status."""
    allowed_fields = (
        "organization_name",
        "generated_proposal_en",
        "generated_proposal_pt",
        "proposal_status",
    )
    payload = {k: v for k, v in updates.items() if k in allowed_fields and v is not None}
    if not payload:
        return None

    if _is_postgres_configured():
        set_clauses = ", ".join(f"{col} = %s" for col in payload)
        values = list(payload.values()) + [proposal_id]
        with _pg_connection() as conn:
            with conn.cursor() as cur:
                cur.execute(
                    f"""
                    UPDATE proposals
                    SET {set_clauses}
                    WHERE id = %s
                    RETURNING id, COALESCE(organization_name, '') AS organization_name,
                              ong_profile, grant_id, match_score,
                              generated_proposal_en,
                              COALESCE(generated_proposal_pt, '') AS generated_proposal_pt,
                              COALESCE(NULLIF(proposal_status, ''), 'draft') AS proposal_status,
                              COALESCE(NULLIF(analysis_json, ''), '{{}}') AS analysis_json,
                              phone_notified, notification_status, created_at;
                    """,
                    tuple(values),
                )
                row = cur.fetchone()
            conn.commit()
        return _serialize_row(dict(row)) if row else None

    set_clauses = ", ".join(f"{col} = ?" for col in payload)
    values = list(payload.values()) + [proposal_id]
    with _sqlite_connection() as conn:
        cur = conn.cursor()
        cur.execute(f"UPDATE proposals SET {set_clauses} WHERE id = ?;", tuple(values))
        if cur.rowcount == 0:
            return None
        row = cur.execute(
            """
            SELECT id, COALESCE(organization_name, '') AS organization_name,
                   ong_profile, grant_id, match_score,
                   generated_proposal_en,
                   COALESCE(generated_proposal_pt, '') AS generated_proposal_pt,
                   COALESCE(NULLIF(proposal_status, ''), 'draft') AS proposal_status,
                   COALESCE(NULLIF(analysis_json, ''), '{}') AS analysis_json,
                   phone_notified, notification_status, created_at
            FROM proposals WHERE id = ?;
            """,
            (proposal_id,),
        ).fetchone()
    return _serialize_row(dict(row)) if row else None


def delete_proposal(proposal_id: int) -> bool:
    """Delete a saved proposal by id in Neon PostgreSQL or SQLite fallback.

    Returns True if a row was deleted, or False if the id was not found.
    """
    if _is_postgres_configured():
        with _pg_connection() as conn:
            with conn.cursor() as cur:
                cur.execute(
                    "DELETE FROM proposals WHERE id = %s RETURNING id;",
                    (proposal_id,),
                )
                deleted = cur.fetchone() is not None
            conn.commit()
        return deleted

    with _sqlite_connection() as conn:
        cur = conn.cursor()
        cur.execute("DELETE FROM proposals WHERE id = ?;", (proposal_id,))
        deleted = cur.rowcount > 0
    return deleted
