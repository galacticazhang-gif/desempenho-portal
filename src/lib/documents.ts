import type { DatabaseSync } from "node:sqlite";
import { contentHash } from "@/lib/content-file";
import { ensurePortalData } from "@/lib/seed";
import {
  isDocumentKind,
  isStatus,
  isTargetRole,
  type DocumentKind,
  type Status,
  type TargetRole,
} from "@/lib/domain";
import { fold } from "@/lib/format";
import type { DocumentRecord, ParsedDocument } from "@/lib/types";

type DocumentRow = {
  slug: string;
  kind: string;
  title_pt: string;
  title_zh: string;
  title_en: string;
  body_pt: string;
  body_zh: string;
  body_en: string;
  status: string;
  version: number;
  sample: number;
  author_pt: string;
  author_zh: string;
  author_en: string;
  effective_date: string | null;
  period_pt: string | null;
  period_zh: string | null;
  period_en: string | null;
  period_date: string | null;
  created_at: string;
  updated_at: string;
  published_at: string | null;
  content_hash: string;
  comment_count?: number;
};

export type DocumentFilters = {
  kind: DocumentKind;
  role?: TargetRole | null;
  status?: Status | null;
  query?: string;
  publishedOnly?: boolean;
  includeHiddenComments?: boolean;
  limit?: number;
};

function database(db?: DatabaseSync): DatabaseSync {
  return db ?? ensurePortalData();
}

function rolesFor(db: DatabaseSync, slugs: string[]): Map<string, TargetRole[]> {
  const map = new Map<string, TargetRole[]>();
  if (slugs.length === 0) return map;
  const placeholders = slugs.map(() => "?").join(", ");
  const rows = db
    .prepare(`SELECT slug, role FROM document_roles WHERE slug IN (${placeholders}) ORDER BY role`)
    .all(...slugs) as unknown as { slug: string; role: string }[];
  for (const row of rows) {
    if (!isTargetRole(row.role)) continue;
    const list = map.get(row.slug) ?? [];
    list.push(row.role);
    map.set(row.slug, list);
  }
  return map;
}

function toRecord(row: DocumentRow, roles: TargetRole[]): DocumentRecord | null {
  if (!isDocumentKind(row.kind) || !isStatus(row.status)) return null;
  return {
    slug: row.slug,
    kind: row.kind,
    titlePt: row.title_pt,
    titleZh: row.title_zh,
    titleEn: row.title_en,
    bodyPt: row.body_pt,
    bodyZh: row.body_zh,
    bodyEn: row.body_en,
    status: row.status,
    version: row.version,
    sample: row.sample === 1,
    authorPt: row.author_pt,
    authorZh: row.author_zh,
    authorEn: row.author_en,
    effectiveDate: row.effective_date,
    periodPt: row.period_pt,
    periodZh: row.period_zh,
    periodEn: row.period_en,
    periodDate: row.period_date,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    publishedAt: row.published_at,
    roles,
    commentCount: row.comment_count ?? 0,
  };
}

function toParsed(doc: DocumentRecord, status: Status): Omit<ParsedDocument, "sourceFile"> {
  return {
    slug: doc.slug,
    kind: doc.kind,
    titlePt: doc.titlePt,
    titleZh: doc.titleZh,
    titleEn: doc.titleEn,
    bodyPt: doc.bodyPt,
    bodyZh: doc.bodyZh,
    bodyEn: doc.bodyEn,
    status,
    roles: doc.roles,
    sample: doc.sample,
    authorPt: doc.authorPt,
    authorZh: doc.authorZh,
    authorEn: doc.authorEn,
    effectiveDate: doc.effectiveDate,
    periodPt: doc.periodPt,
    periodZh: doc.periodZh,
    periodEn: doc.periodEn,
    periodDate: doc.periodDate,
  };
}

export function listDocuments(filters: DocumentFilters, db?: DatabaseSync): DocumentRecord[] {
  const conn = database(db);
  const where = ["d.kind = ?"];
  const params: (string | number)[] = [filters.includeHiddenComments ? 1 : 0, filters.kind];

  if (filters.publishedOnly) {
    where.push("d.status = 'published'");
  } else if (filters.status) {
    where.push("d.status = ?");
    params.push(filters.status);
  }

  if (filters.role) {
    where.push(
      "EXISTS (SELECT 1 FROM document_roles r WHERE r.slug = d.slug AND r.role = ?)",
    );
    params.push(filters.role);
  }

  const query = filters.query?.trim().slice(0, 120) ?? "";
  if (query) {
    where.push("instr(d.search_text, ?) > 0");
    params.push(fold(query));
  }

  const limit = Math.min(Math.max(filters.limit ?? 200, 1), 200);
  params.push(limit);

  const rows = conn
    .prepare(
      `SELECT d.slug, d.kind, d.title_pt, d.title_zh, d.title_en, d.body_pt, d.body_zh,
              d.body_en, d.status, d.version, d.sample, d.author_pt, d.author_zh, d.author_en,
              d.effective_date, d.period_pt, d.period_zh, d.period_en, d.period_date,
              d.created_at, d.updated_at, d.published_at, d.content_hash,
              (
                SELECT COUNT(*) FROM comments c
                WHERE c.subject_slug = d.slug AND (? = 1 OR c.hidden = 0)
              ) AS comment_count
       FROM documents d
       WHERE ${where.join(" AND ")}
       ORDER BY COALESCE(CASE WHEN d.kind = 'policy' THEN d.effective_date ELSE d.period_date END, '') DESC,
                d.updated_at DESC
       LIMIT ?`,
    )
    .all(...params) as unknown as DocumentRow[];

  const roleMap = rolesFor(
    conn,
    rows.map((row) => row.slug),
  );
  return rows.flatMap((row) => {
    const record = toRecord(row, roleMap.get(row.slug) ?? []);
    return record ? [record] : [];
  });
}

export function getDocument(slug: string, db?: DatabaseSync): DocumentRecord | null {
  const conn = database(db);
  const row = conn
    .prepare(
      `SELECT d.slug, d.kind, d.title_pt, d.title_zh, d.title_en, d.body_pt, d.body_zh,
              d.body_en, d.status, d.version, d.sample, d.author_pt, d.author_zh, d.author_en,
              d.effective_date, d.period_pt, d.period_zh, d.period_en, d.period_date,
              d.created_at, d.updated_at, d.published_at, d.content_hash,
              (
                SELECT COUNT(*) FROM comments c WHERE c.subject_slug = d.slug
              ) AS comment_count
       FROM documents d
       WHERE d.slug = ?`,
    )
    .get(slug) as DocumentRow | undefined;
  if (!row) return null;
  return toRecord(row, rolesFor(conn, [slug]).get(slug) ?? []);
}

export function countByStatus(
  kind: DocumentKind,
  db?: DatabaseSync,
): Record<Status, number> {
  const conn = database(db);
  const counts: Record<Status, number> = { draft: 0, published: 0, archived: 0 };
  const rows = conn
    .prepare("SELECT status, COUNT(*) AS n FROM documents WHERE kind = ? GROUP BY status")
    .all(kind) as unknown as { status: string; n: number }[];
  for (const row of rows) {
    if (isStatus(row.status)) counts[row.status] = Number(row.n);
  }
  return counts;
}

export type StatusNotice = "published" | "unpublished" | "archived" | "restored";

export function applyDocumentStatus(
  slug: string,
  status: Status,
  db?: DatabaseSync,
): { document: DocumentRecord; notice: StatusNotice } | null {
  const conn = database(db);
  const current = getDocument(slug, conn);
  if (!current) return null;
  if (current.status === status) {
    const notice: StatusNotice =
      status === "published" ? "published" : status === "archived" ? "archived" : "unpublished";
    return { document: current, notice };
  }

  const next = toParsed(current, status);
  const now = new Date().toISOString();
  const publishedAt =
    status === "published"
      ? current.status === "published" && current.publishedAt
        ? current.publishedAt
        : now
      : null;
  const notice: StatusNotice =
    status === "published"
      ? "published"
      : status === "archived"
        ? "archived"
        : current.status === "archived"
          ? "restored"
          : "unpublished";

  conn
    .prepare(
      `UPDATE documents
       SET status = ?, version = ?, content_hash = ?, updated_at = ?, published_at = ?
       WHERE slug = ?`,
    )
    .run(status, current.version + 1, contentHash(next), now, publishedAt, slug);

  const updated = getDocument(slug, conn);
  if (!updated) return null;
  return { document: updated, notice };
}
