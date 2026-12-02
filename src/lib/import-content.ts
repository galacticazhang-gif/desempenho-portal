import fs from "node:fs";
import path from "node:path";
import type { DatabaseSync } from "node:sqlite";
import { contentHash, ContentParseError, parseContentFile } from "@/lib/content-file";
import { withTransaction } from "@/lib/db";
import type { DocumentKind, TargetRole } from "@/lib/domain";
import { fold } from "@/lib/format";
import { dictionary } from "@/lib/i18n";
import type { ParsedDocument } from "@/lib/types";

export type ImportFolders = {
  policies: string;
  performance: string;
};

export type ImportRow = {
  file: string;
  slug: string;
  kind: DocumentKind;
  action: "created" | "updated" | "unchanged";
  version: number;
};

export type ImportError = {
  file: string;
  message: string;
};

export type ImportReport = {
  applied: boolean;
  rows: ImportRow[];
  errors: ImportError[];
  created: number;
  updated: number;
  unchanged: number;
};

type ExistingDocument = {
  slug: string;
  kind: string;
  content_hash: string;
  version: number;
  status: string;
  published_at: string | null;
  created_at: string;
};

export function defaultContentFolders(): ImportFolders {
  return {
    policies: path.join(process.cwd(), "content", "policies"),
    performance: path.join(process.cwd(), "content", "performance"),
  };
}

function listMarkdown(dir: string): string[] {
  if (!fs.existsSync(dir)) {
    throw new Error(`Folder not found: ${dir}`);
  }
  return fs
    .readdirSync(dir)
    .filter((name) => !name.startsWith(".") && !name.startsWith("_"))
    .filter((name) => name.endsWith(".md") || name.endsWith(".markdown"))
    .sort()
    .map((name) => path.join(dir, name));
}

export function buildSearchText(doc: Omit<ParsedDocument, "sourceFile">): string {
  const roleWords = doc.roles.flatMap((role) => [role, dictionary.roles[role]]);
  return fold(
    [
      doc.titleEn,
      doc.titlePt,
      doc.titleZh,
      doc.bodyEn,
      doc.bodyPt,
      doc.bodyZh,
      doc.authorEn,
      doc.authorPt,
      doc.authorZh,
      doc.periodEn ?? "",
      doc.periodPt ?? "",
      doc.periodZh ?? "",
      doc.effectiveDate ?? "",
      doc.periodDate ?? "",
      ...roleWords,
    ].join("\n"),
  );
}

function readExisting(db: DatabaseSync): Map<string, ExistingDocument> {
  const rows = db
    .prepare(
      `SELECT slug, kind, content_hash, version, status, published_at, created_at
       FROM documents`,
    )
    .all() as unknown as ExistingDocument[];
  return new Map(rows.map((row) => [row.slug, row]));
}

function replaceRoles(db: DatabaseSync, slug: string, roles: TargetRole[]): void {
  db.prepare("DELETE FROM document_roles WHERE slug = ?").run(slug);
  const insert = db.prepare("INSERT INTO document_roles (slug, role) VALUES (?, ?)");
  for (const role of roles) insert.run(slug, role);
}

export function importFromFolders(db: DatabaseSync, folders: ImportFolders): ImportReport {
  const errors: ImportError[] = [];
  const parsed: ParsedDocument[] = [];
  const seen = new Set<string>();

  let files: { file: string; kind: DocumentKind }[] = [];
  try {
    files = [
      ...listMarkdown(folders.policies).map((file) => ({ file, kind: "policy" as const })),
      ...listMarkdown(folders.performance).map((file) => ({
        file,
        kind: "performance" as const,
      })),
    ];
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not read content folders";
    return { applied: false, rows: [], errors: [{ file: "", message }], created: 0, updated: 0, unchanged: 0 };
  }

  for (const entry of files) {
    try {
      const doc = parseContentFile(entry.file, entry.kind);
      if (seen.has(doc.slug)) {
        errors.push({ file: entry.file, message: `Duplicate slug "${doc.slug}"` });
      } else {
        seen.add(doc.slug);
        parsed.push(doc);
      }
    } catch (error) {
      const message =
        error instanceof ContentParseError || error instanceof Error
          ? error.message
          : "Could not parse file";
      errors.push({ file: entry.file, message });
    }
  }

  if (errors.length > 0) {
    return { applied: false, rows: [], errors, created: 0, updated: 0, unchanged: 0 };
  }

  const existing = readExisting(db);
  for (const doc of parsed) {
    const current = existing.get(doc.slug);
    if (current && current.kind !== doc.kind) {
      errors.push({
        file: doc.sourceFile,
        message: `Slug "${doc.slug}" already exists as ${current.kind} and cannot change kind`,
      });
    }
  }
  if (errors.length > 0) {
    return { applied: false, rows: [], errors, created: 0, updated: 0, unchanged: 0 };
  }

  const rows: ImportRow[] = [];
  const now = new Date().toISOString();

  withTransaction(db, () => {
    const insert = db.prepare(
      `INSERT INTO documents (
        slug, kind, title_pt, title_zh, title_en, body_pt, body_zh, body_en, status, version,
        sample, author_pt, author_zh, author_en, effective_date, period_pt, period_zh, period_en,
        period_date, search_text, content_hash, created_at, updated_at, published_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    const update = db.prepare(
      `UPDATE documents SET
        title_pt = ?, title_zh = ?, title_en = ?, body_pt = ?, body_zh = ?, body_en = ?,
        status = ?, version = ?, sample = ?, author_pt = ?, author_zh = ?, author_en = ?,
        effective_date = ?, period_pt = ?, period_zh = ?, period_en = ?, period_date = ?,
        search_text = ?, content_hash = ?, updated_at = ?, published_at = ?
       WHERE slug = ?`,
    );

    for (const doc of parsed) {
      const hash = contentHash(doc);
      const search = buildSearchText(doc);
      const current = existing.get(doc.slug);
      if (current && current.content_hash === hash) {
        rows.push({
          file: doc.sourceFile,
          slug: doc.slug,
          kind: doc.kind,
          action: "unchanged",
          version: current.version,
        });
        continue;
      }

      const version = current ? current.version + 1 : 1;
      const createdAt = current?.created_at ?? now;
      const publishedAt =
        doc.status === "published"
          ? current?.status === "published" && current.published_at
            ? current.published_at
            : now
          : null;

      if (!current) {
        insert.run(
          doc.slug,
          doc.kind,
          doc.titlePt,
          doc.titleZh,
          doc.titleEn,
          doc.bodyPt,
          doc.bodyZh,
          doc.bodyEn,
          doc.status,
          version,
          doc.sample ? 1 : 0,
          doc.authorPt,
          doc.authorZh,
          doc.authorEn,
          doc.effectiveDate,
          doc.periodPt,
          doc.periodZh,
          doc.periodEn,
          doc.periodDate,
          search,
          hash,
          createdAt,
          now,
          publishedAt,
        );
      } else {
        update.run(
          doc.titlePt,
          doc.titleZh,
          doc.titleEn,
          doc.bodyPt,
          doc.bodyZh,
          doc.bodyEn,
          doc.status,
          version,
          doc.sample ? 1 : 0,
          doc.authorPt,
          doc.authorZh,
          doc.authorEn,
          doc.effectiveDate,
          doc.periodPt,
          doc.periodZh,
          doc.periodEn,
          doc.periodDate,
          search,
          hash,
          now,
          publishedAt,
          doc.slug,
        );
      }
      replaceRoles(db, doc.slug, doc.roles);
      rows.push({
        file: doc.sourceFile,
        slug: doc.slug,
        kind: doc.kind,
        action: current ? "updated" : "created",
        version,
      });
    }
  });

  return {
    applied: true,
    rows,
    errors: [],
    created: rows.filter((row) => row.action === "created").length,
    updated: rows.filter((row) => row.action === "updated").length,
    unchanged: rows.filter((row) => row.action === "unchanged").length,
  };
}
