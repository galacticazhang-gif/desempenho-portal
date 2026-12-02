import type { DatabaseSync } from "node:sqlite";
import { countValue, openAppDatabase } from "@/lib/db";
import { defaultContentFolders, importFromFolders } from "@/lib/import-content";

const SAMPLE_FLAG = "sample_comments_en_v1";

function insertComment(
  db: DatabaseSync,
  comment: {
    id: string;
    slug: string;
    authorName: string;
    parentId: string | null;
    body: string;
    hidden: boolean;
    createdAt: string;
  },
): void {
  const exists = db.prepare("SELECT slug FROM documents WHERE slug = ?").get(comment.slug);
  if (!exists) return;
  const already = db.prepare("SELECT id FROM comments WHERE id = ?").get(comment.id);
  if (already) {
    db.prepare(
      `UPDATE comments SET author_name = ?, body = ?, updated_at = ? WHERE id = ?`,
    ).run(comment.authorName, comment.body, comment.createdAt, comment.id);
    return;
  }
  db.prepare(
    `INSERT INTO comments (id, subject_slug, author_name, parent_id, body, hidden, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    comment.id,
    comment.slug,
    comment.authorName,
    comment.parentId,
    comment.body,
    comment.hidden ? 1 : 0,
    comment.createdAt,
    comment.createdAt,
  );
}

export function seedSampleComments(db: DatabaseSync): void {
  const already = db.prepare("SELECT value FROM meta WHERE key = ?").get(SAMPLE_FLAG);
  if (already) return;

  insertComment(db, {
    id: "cmt_sample_policy_root",
    slug: "exemplo-objetivos-trimestrais",
    authorName: "Lúcia Gomes",
    parentId: null,
    body: "Example: agreeing the goals with the senior leader before sharing them with the team avoids surprises at the review. Can we add a goal template in the next imported version?",
    hidden: false,
    createdAt: "2026-03-18T09:30:00.000Z",
  });
  insertComment(db, {
    id: "cmt_sample_policy_reply",
    slug: "exemplo-objetivos-trimestrais",
    authorName: "Carlos Pinto",
    parentId: "cmt_sample_policy_root",
    body: "Example: yes. The template belongs in the imported text. The portal is not where the policy body is edited.",
    hidden: false,
    createdAt: "2026-03-18T11:05:00.000Z",
  });
  insertComment(db, {
    id: "cmt_sample_perf_root",
    slug: "exemplo-resultados-2026-t1",
    authorName: "Lúcia Gomes",
    parentId: null,
    body: "Example: the figures for this quarter are labeled as an example, so they should not be read as official results.",
    hidden: false,
    createdAt: "2026-04-08T10:00:00.000Z",
  });
  insertComment(db, {
    id: "cmt_sample_perf_reply",
    slug: "exemplo-resultados-2026-t1",
    authorName: "Carlos Pinto",
    parentId: "cmt_sample_perf_root",
    body: "Example: confirmed. When real content arrives, import replaces this text and the comments stay.",
    hidden: false,
    createdAt: "2026-04-08T10:20:00.000Z",
  });

  db.prepare("INSERT INTO meta (key, value) VALUES (?, ?)").run(SAMPLE_FLAG, "1");
}

export function seedDatabase(db: DatabaseSync): void {
  const documents = countValue(db.prepare("SELECT COUNT(*) AS n FROM documents").get());
  if (documents === 0) {
    const report = importFromFolders(db, defaultContentFolders());
    if (!report.applied) {
      const details = report.errors
        .map((error) => `${error.file || "import"}: ${error.message}`)
        .join("\n");
      throw new Error(`Could not import sample content.\n${details}`);
    }
  }
  seedSampleComments(db);
}

export function ensurePortalData(): DatabaseSync {
  const db = openAppDatabase();
  seedDatabase(db);
  return db;
}
