import { randomUUID } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import { ensurePortalData } from "@/lib/seed";
import type { CommentNode, CommentRecord } from "@/lib/types";

const ID_PATTERN = /^[A-Za-z0-9_-]{8,80}$/;

type CommentRow = {
  id: string;
  subject_slug: string;
  parent_id: string | null;
  body: string;
  hidden: number;
  created_at: string;
  author_name: string;
};

function database(db?: DatabaseSync): DatabaseSync {
  return db ?? ensurePortalData();
}

function toRecord(row: CommentRow): CommentRecord {
  return {
    id: row.id,
    subjectSlug: row.subject_slug,
    parentId: row.parent_id,
    body: row.body,
    hidden: row.hidden === 1,
    createdAt: row.created_at,
    authorName: row.author_name,
  };
}

export function listCommentThreads(slug: string, db?: DatabaseSync): CommentNode[] {
  const conn = database(db);
  const rows = conn
    .prepare(
      `SELECT id, subject_slug, parent_id, body, hidden, created_at, author_name
       FROM comments
       WHERE subject_slug = ?
       ORDER BY created_at ASC`,
    )
    .all(slug) as unknown as CommentRow[];

  const records = rows.map(toRecord);
  const hiddenIds = new Set(records.filter((record) => record.hidden).map((record) => record.id));
  const visible = records.filter(
    (record) => !record.hidden && !(record.parentId && hiddenIds.has(record.parentId)),
  );
  const roots = visible.filter((record) => !record.parentId);
  return roots.map((root) => ({
    ...root,
    replies: visible.filter((record) => record.parentId === root.id),
  }));
}

export function addComment(
  input: {
    slug: string;
    authorName: string;
    body: string;
    parentId: string | null;
  },
  db?: DatabaseSync,
): { ok: true } | { ok: false; reason: "invalid" | "closed" | "parent" } {
  const body = input.body.replace(/\u0000/g, "").trim();
  const authorName = input.authorName.replace(/\u0000/g, "").trim().slice(0, 80);
  if (body.length < 1 || body.length > 4000) return { ok: false, reason: "invalid" };
  if (input.parentId && !ID_PATTERN.test(input.parentId)) return { ok: false, reason: "parent" };

  const conn = database(db);
  const document = conn
    .prepare("SELECT status FROM documents WHERE slug = ?")
    .get(input.slug) as { status: string } | undefined;
  if (!document || document.status !== "published") return { ok: false, reason: "closed" };

  if (input.parentId) {
    const parent = conn
      .prepare("SELECT id, parent_id, hidden, subject_slug FROM comments WHERE id = ?")
      .get(input.parentId) as
      | { id: string; parent_id: string | null; hidden: number; subject_slug: string }
      | undefined;
    if (
      !parent ||
      parent.subject_slug !== input.slug ||
      parent.parent_id ||
      parent.hidden === 1
    ) {
      return { ok: false, reason: "parent" };
    }
  }

  const now = new Date().toISOString();
  conn
    .prepare(
      `INSERT INTO comments (id, subject_slug, author_name, parent_id, body, hidden, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, 0, ?, ?)`,
    )
    .run(randomUUID(), input.slug, authorName, input.parentId, body, now, now);
  return { ok: true };
}
