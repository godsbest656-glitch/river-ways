import sqlite3
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
MIGRATION = ROOT / "migrations" / "0001_platform_foundation.sql"


class PlatformSchemaTests(unittest.TestCase):
    def setUp(self):
        self.db = sqlite3.connect(":memory:")
        self.db.execute("PRAGMA foreign_keys = ON")
        self.db.executescript(MIGRATION.read_text(encoding="utf-8"))
        self.db.executemany(
            "INSERT INTO organisations (id, name, created_at, updated_at) VALUES (?, ?, ?, ?)",
            [
                ("org-a", "Organisation A", "2026-12-28T00:00:00Z", "2026-12-28T00:00:00Z"),
                ("org-b", "Organisation B", "2026-12-28T00:00:00Z", "2026-12-28T00:00:00Z"),
            ],
        )
        self.db.executemany(
            """INSERT INTO users
               (id, identity_issuer, identity_subject, created_at, updated_at)
               VALUES (?, ?, ?, ?, ?)""",
            [
                ("user-a", "https://identity.example", "subject-a", "2026-12-28T00:00:00Z", "2026-12-28T00:00:00Z"),
                ("user-b", "https://identity.example", "subject-b", "2026-12-28T00:00:00Z", "2026-12-28T00:00:00Z"),
            ],
        )
        self.db.executemany(
            """INSERT INTO organisation_memberships
               (id, organisation_id, user_id, role, created_at, updated_at)
               VALUES (?, ?, ?, ?, ?, ?)""",
            [
                ("membership-a", "org-a", "user-a", "owner", "2026-12-28T00:00:00Z", "2026-12-28T00:00:00Z"),
                ("membership-b", "org-b", "user-b", "owner", "2026-12-28T00:00:00Z", "2026-12-28T00:00:00Z"),
            ],
        )
        self.db.execute(
            """INSERT INTO workspaces
               (id, organisation_id, name, created_by, created_at, updated_at)
               VALUES ('workspace-a', 'org-a', 'Workspace A', 'user-a', '2026-12-28T00:00:00Z', '2026-12-28T00:00:00Z')"""
        )

    def tearDown(self):
        self.db.close()

    def test_valid_workspace_membership_and_evidence_are_accepted(self):
        self.db.execute(
            """INSERT INTO workspace_memberships
               (id, organisation_id, workspace_id, user_id, role, created_at, updated_at)
               VALUES ('workspace-member-a', 'org-a', 'workspace-a', 'user-a', 'owner', '2026-12-28T00:00:00Z', '2026-12-28T00:00:00Z')"""
        )
        self.db.execute(
            """INSERT INTO evidence_items
               (id, organisation_id, workspace_id, source_type, title, provenance_json,
                captured_at, received_at, created_by, created_at, updated_at)
               VALUES ('evidence-a', 'org-a', 'workspace-a', 'manual_note', 'Evidence',
                       '{}', '2026-12-28T00:00:00Z', '2026-12-28T00:00:00Z',
                       'user-a', '2026-12-28T00:00:00Z', '2026-12-28T00:00:00Z')"""
        )
        self.assertEqual(self.db.execute("PRAGMA foreign_key_check").fetchall(), [])

    def test_workspace_cannot_be_granted_to_a_user_from_another_organisation(self):
        with self.assertRaises(sqlite3.IntegrityError):
            self.db.execute(
                """INSERT INTO workspace_memberships
                   (id, organisation_id, workspace_id, user_id, role, created_at, updated_at)
                   VALUES ('bad-member', 'org-a', 'workspace-a', 'user-b', 'member', '2026-12-28T00:00:00Z', '2026-12-28T00:00:00Z')"""
            )

    def test_business_profile_and_evidence_cannot_cross_organisation_boundary(self):
        with self.assertRaises(sqlite3.IntegrityError):
            self.db.execute(
                """INSERT INTO business_profiles
                   (id, organisation_id, workspace_id, business_name, created_by, updated_by, created_at, updated_at)
                   VALUES ('bad-profile', 'org-b', 'workspace-a', 'Wrong tenant', 'user-b', 'user-b',
                           '2026-12-28T00:00:00Z', '2026-12-28T00:00:00Z')"""
            )
        with self.assertRaises(sqlite3.IntegrityError):
            self.db.execute(
                """INSERT INTO evidence_items
                   (id, organisation_id, workspace_id, source_type, title, provenance_json,
                    captured_at, received_at, created_by, created_at, updated_at)
                   VALUES ('bad-evidence', 'org-b', 'workspace-a', 'manual_note', 'Wrong tenant',
                           '{}', '2026-12-28T00:00:00Z', '2026-12-28T00:00:00Z',
                           'user-b', '2026-12-28T00:00:00Z', '2026-12-28T00:00:00Z')"""
            )

    def test_audit_actor_must_belong_to_the_recorded_organisation(self):
        with self.assertRaises(sqlite3.IntegrityError):
            self.db.execute(
                """INSERT INTO audit_events
                   (id, organisation_id, actor_user_id, event_type, subject_type, subject_id, outcome, occurred_at)
                   VALUES ('bad-audit', 'org-a', 'user-b', 'workspace.updated', 'workspace', 'workspace-a',
                           'success', '2026-12-28T00:00:00Z')"""
            )

    def test_system_audit_event_can_have_no_human_actor(self):
        self.db.execute(
            """INSERT INTO audit_events
               (id, organisation_id, actor_user_id, event_type, subject_type, subject_id, outcome, occurred_at)
               VALUES ('system-audit', 'org-a', NULL, 'system.maintenance', 'organisation', 'org-a',
                       'success', '2026-12-28T00:00:00Z')"""
        )

    def test_audit_events_are_append_only(self):
        self.db.execute(
            """INSERT INTO audit_events
               (id, organisation_id, event_type, subject_type, subject_id, outcome, occurred_at)
               VALUES ('audit-immutable', 'org-a', 'workspace.created', 'workspace', 'workspace-a',
                       'success', '2026-12-28T00:00:00Z')"""
        )
        with self.assertRaisesRegex(sqlite3.IntegrityError, "append-only"):
            self.db.execute(
                "UPDATE audit_events SET outcome = 'failure' WHERE id = 'audit-immutable'"
            )
        with self.assertRaisesRegex(sqlite3.IntegrityError, "append-only"):
            self.db.execute(
                "DELETE FROM audit_events WHERE id = 'audit-immutable'"
            )

    def test_audit_corrections_can_be_recorded_as_new_events(self):
        self.db.executemany(
            """INSERT INTO audit_events
               (id, organisation_id, event_type, subject_type, subject_id, outcome, occurred_at)
               VALUES (?, 'org-a', ?, 'workspace', 'workspace-a', ?, ?)""",
            [
                ("audit-original", "workspace.updated", "failure", "2026-12-28T00:00:00Z"),
                ("audit-correction", "audit.corrected", "success", "2026-12-28T00:01:00Z"),
            ],
        )
        rows = self.db.execute(
            "SELECT id FROM audit_events ORDER BY occurred_at"
        ).fetchall()
        self.assertEqual(rows, [("audit-original",), ("audit-correction",)])


if __name__ == "__main__":
    unittest.main()
