import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const SCHEMA = `
CREATE TABLE IF NOT EXISTS meta (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS documents (
  slug TEXT PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('policy', 'performance')),
  title_pt TEXT NOT NULL,
  title_zh TEXT NOT NULL DEFAULT '',
  title_en TEXT NOT NULL DEFAULT '',
  body_pt TEXT NOT NULL,
  body_zh TEXT NOT NULL DEFAULT '',
  body_en TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL CHECK (status IN ('draft', 'published', 'archived')),
  version INTEGER NOT NULL,
  sample INTEGER NOT NULL DEFAULT 0,
  author_pt TEXT NOT NULL DEFAULT '',
  author_zh TEXT NOT NULL DEFAULT '',
  author_en TEXT NOT NULL DEFAULT '',
  effective_date TEXT,
  period_pt TEXT,
  period_zh TEXT,
  period_en TEXT,
  period_date TEXT,
  search_text TEXT NOT NULL DEFAULT '',
  content_hash TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  published_at TEXT
);

CREATE TABLE IF NOT EXISTS document_roles (
  slug TEXT NOT NULL REFERENCES documents(slug) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('supervisor', 'senior_leader', 'leader', 'acting_leader')),
  PRIMARY KEY (slug, role)
);

CREATE TABLE IF NOT EXISTS comments (
  id TEXT PRIMARY KEY,
  subject_slug TEXT NOT NULL REFERENCES documents(slug) ON DELETE CASCADE,
  author_name TEXT NOT NULL DEFAULT '',
  parent_id TEXT REFERENCES comments(id) ON DELETE CASCADE,
  body TEXT NOT NULL,
  hidden INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_documents_kind_status ON documents(kind, status);
CREATE INDEX IF NOT EXISTS idx_comments_subject ON comments(subject_slug);
`;

const pool = new Map<string, DatabaseSync>();

export function databasePath(): string {
  return process.env.DESEMPENHO_DB ?? path.join(process.cwd(), "data", "desempenho.sqlite");
}

export function openDatabase(file: string): DatabaseSync {
  if (file !== ":memory:") {
    const cached = pool.get(file);
    if (cached) return cached;
    fs.mkdirSync(path.dirname(file), { recursive: true });
  }

  const db = new DatabaseSync(file);
  db.exec("PRAGMA foreign_keys = ON");
  db.exec("PRAGMA busy_timeout = 5000");
  if (file !== ":memory:") {
    db.exec("PRAGMA journal_mode = WAL");
    pool.set(file, db);
  }
  migrate(db);
  return db;
}

function tableColumns(db: DatabaseSync, table: string): string[] {
  const rows = db.prepare(`PRAGMA table_info(${table})`).all() as unknown as { name: string }[];
  return rows.map((row) => row.name);
}

function relaxLegacyComments(db: DatabaseSync): void {
  const columns = tableColumns(db, "comments");
  if (!columns.includes("author_id")) return;

  db.exec("PRAGMA foreign_keys = OFF");
  db.exec(`
    CREATE TABLE comments_next (
      id TEXT PRIMARY KEY,
      subject_slug TEXT NOT NULL,
      author_name TEXT NOT NULL DEFAULT '',
      parent_id TEXT,
      body TEXT NOT NULL,
      hidden INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);
  const nameExpr = tableColumns(db, "users").includes("name")
    ? "COALESCE(u.name, '')"
    : "''";
  db.exec(`
    INSERT INTO comments_next (id, subject_slug, author_name, parent_id, body, hidden, created_at, updated_at)
    SELECT c.id, c.subject_slug, ${nameExpr}, c.parent_id, c.body, c.hidden, c.created_at, c.updated_at
    FROM comments c
    LEFT JOIN users u ON u.id = c.author_id
  `);
  db.exec("DROP TABLE comments");
  db.exec("ALTER TABLE comments_next RENAME TO comments");
  db.exec("CREATE INDEX IF NOT EXISTS idx_comments_subject ON comments(subject_slug)");
  db.exec("PRAGMA foreign_keys = ON");
}

function addColumn(db: DatabaseSync, table: string, name: string, definition: string): void {
  if (tableColumns(db, table).includes(name)) return;
  db.exec(`ALTER TABLE ${table} ADD COLUMN ${name} ${definition}`);
}

export function migrate(db: DatabaseSync): void {
  db.exec(SCHEMA);
  relaxLegacyComments(db);
  addColumn(db, "documents", "title_en", "TEXT NOT NULL DEFAULT ''");
  addColumn(db, "documents", "body_en", "TEXT NOT NULL DEFAULT ''");
  addColumn(db, "documents", "author_en", "TEXT NOT NULL DEFAULT ''");
  addColumn(db, "documents", "period_en", "TEXT");
  db.exec("DROP TABLE IF EXISTS sessions");
  db.exec("DROP TABLE IF EXISTS users");
}

export function openAppDatabase(): DatabaseSync {
  return openDatabase(databasePath());
}

export function withTransaction(db: DatabaseSync, fn: () => void): void {
  db.exec("BEGIN IMMEDIATE");
  try {
    fn();
    db.exec("COMMIT");
  } catch (error) {
    try {
      db.exec("ROLLBACK");
    } catch {
      // The transaction may already be closed.
    }
    throw error;
  }
}

export function countValue(row: unknown): number {
  if (!row || typeof row !== "object" || !("n" in row)) return 0;
  const value = (row as { n: unknown }).n;
  return typeof value === "number" ? value : Number(value);
}
