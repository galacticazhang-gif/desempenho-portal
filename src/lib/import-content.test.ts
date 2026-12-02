import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { openDatabase } from "./db";
import { importFromFolders } from "./import-content";
import { getDocument, listDocuments } from "./documents";

function writePolicy(dir: string, slug: string, body: string, status = "published") {
  fs.writeFileSync(
    path.join(dir, `${slug}.md`),
    `---
slug: ${slug}
title_pt: "Título ${slug}"
title_zh: "标题"
status: ${status}
roles:
  - supervisor
sample: true
effective_date: "2026-02-01"
---

${body}

:::zh

中文 ${body}
`,
  );
}

test("import creates a policy and updates it in place without removing comments", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "desempenho-"));
  const policies = path.join(root, "policies");
  const performance = path.join(root, "performance");
  fs.mkdirSync(policies);
  fs.mkdirSync(performance);
  const db = openDatabase(":memory:");

  writePolicy(policies, "exemplo-import", "Versão inicial.");
  const created = importFromFolders(db, { policies, performance });
  assert.equal(created.applied, true);
  assert.equal(created.created, 1);
  assert.equal(getDocument("exemplo-import", db)?.version, 1);

  db.prepare(
    `INSERT INTO comments (id, subject_slug, author_name, parent_id, body, hidden, created_at, updated_at)
     VALUES ('cmt_test_keep', 'exemplo-import', 'Pessoa', NULL, 'Mantém-me', 0, '2026-03-01T00:00:00.000Z', '2026-03-01T00:00:00.000Z')`,
  ).run();

  writePolicy(policies, "exemplo-import", "Versão revista.");
  const updated = importFromFolders(db, { policies, performance });
  assert.equal(updated.updated, 1);
  const doc = getDocument("exemplo-import", db);
  assert.equal(doc?.version, 2);
  assert.match(doc?.bodyPt ?? "", /Versão revista/);
  const comment = db
    .prepare("SELECT body FROM comments WHERE id = 'cmt_test_keep'")
    .get() as { body: string };
  assert.equal(comment.body, "Mantém-me");

  const again = importFromFolders(db, { policies, performance });
  assert.equal(again.unchanged, 1);
  assert.equal(getDocument("exemplo-import", db)?.version, 2);

  const visible = listDocuments(
    { kind: "policy", publishedOnly: true, query: "revista" },
    db,
  );
  assert.equal(visible.length, 1);

  writePolicy(policies, "exemplo-import", "Ainda em rascunho.", "draft");
  importFromFolders(db, { policies, performance });
  const hiddenFromReaders = listDocuments({ kind: "policy", publishedOnly: true }, db);
  assert.equal(hiddenFromReaders.length, 0);
  const drafts = listDocuments({ kind: "policy", status: "draft" }, db);
  assert.equal(drafts.length, 1);

  db.close();
  fs.rmSync(root, { recursive: true, force: true });
});

test("a broken file blocks the import and leaves the database unchanged", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "desempenho-bad-"));
  const policies = path.join(root, "policies");
  const performance = path.join(root, "performance");
  fs.mkdirSync(policies);
  fs.mkdirSync(performance);
  const db = openDatabase(":memory:");
  writePolicy(policies, "exemplo-ok", "Correto.");
  fs.writeFileSync(
    path.join(policies, "exemplo-mau.md"),
    `---
slug: exemplo-mau
title_pt: "Mau"
status: later
roles:
  - leader
effective_date: "2026-01-01"
---

Texto.
`,
  );

  const report = importFromFolders(db, { policies, performance });
  assert.equal(report.applied, false);
  assert.equal(getDocument("exemplo-ok", db), null);
  db.close();
  fs.rmSync(root, { recursive: true, force: true });
});
