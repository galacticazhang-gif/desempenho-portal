import assert from "node:assert/strict";
import test from "node:test";
import { contentHash, ContentParseError, parseContent } from "./content-file";

const policy = `---
slug: exemplo-a
title_pt: "Metas"
title_zh: "目标"
status: published
roles:
  - leader
sample: true
effective_date: "2026-01-15"
---

Texto em português.

:::zh

中文内容。
`;

test("parses bilingual policy markdown", () => {
  const doc = parseContent(policy, { filePath: "exemplo-a.md", kind: "policy" });
  assert.equal(doc.slug, "exemplo-a");
  assert.equal(doc.titleZh, "目标");
  assert.equal(doc.bodyPt, "Texto em português.");
  assert.equal(doc.bodyZh, "中文内容。");
  assert.equal(doc.titleEn, "");
  assert.equal(doc.bodyEn, "");
  assert.equal(doc.effectiveDate, "2026-01-15");
  assert.deepEqual(doc.roles, ["leader"]);
  assert.equal(doc.sample, true);
});

test("reads the English copy visitors see", () => {
  const raw = `---
slug: exemplo-a
title_pt: "Metas"
title_en: "Quarterly goals"
author_en: "Example team"
status: published
roles:
  - leader
sample: true
effective_date: "2026-01-15"
---

Texto em português.

:::zh

中文内容。

:::en

**Example.** Demonstration text, not official policy.
`;
  const doc = parseContent(raw, { filePath: "exemplo-a.md", kind: "policy" });
  assert.equal(doc.titleEn, "Quarterly goals");
  assert.equal(doc.authorEn, "Example team");
  assert.equal(doc.bodyPt, "Texto em português.");
  assert.equal(doc.bodyZh, "中文内容。");
  assert.match(doc.bodyEn, /Demonstration text/);
  assert.equal(doc.periodEn, null);
});

test("rejects a performance post without a period", () => {
  assert.throws(
    () => parseContent(policy, { filePath: "exemplo-a.md", kind: "performance" }),
    (error: unknown) =>
      error instanceof ContentParseError && error.message.includes("period_pt"),
  );
});

test("content hash changes when the body changes and stays stable otherwise", () => {
  const doc = parseContent(policy, { filePath: "exemplo-a.md", kind: "policy" });
  const { sourceFile, ...canonical } = doc;
  assert.match(sourceFile, /exemplo-a\.md$/);
  const first = contentHash(canonical);
  assert.equal(contentHash(canonical), first);
  const second = contentHash({ ...canonical, bodyPt: "Outro texto." });
  assert.notEqual(second, first);
});
