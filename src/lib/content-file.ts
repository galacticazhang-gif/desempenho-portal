import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { z } from "zod";
import {
  DOCUMENT_KINDS,
  STATUSES,
  TARGET_ROLES,
  type DocumentKind,
} from "@/lib/domain";
import type { ParsedDocument } from "@/lib/types";

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

const frontmatterSchema = z.object({
  slug: z.string().regex(SLUG),
  title_pt: z.string().min(1).max(200),
  title_zh: z.string().max(200).optional().default(""),
  title_en: z.string().max(200).optional().default(""),
  status: z.enum(STATUSES),
  roles: z.array(z.enum(TARGET_ROLES)).min(1),
  sample: z.boolean().optional().default(false),
  author_pt: z.string().max(120).optional().default(""),
  author_zh: z.string().max(120).optional().default(""),
  author_en: z.string().max(120).optional().default(""),
  effective_date: z.string().regex(DATE).optional(),
  period_pt: z.string().max(120).optional(),
  period_zh: z.string().max(120).optional(),
  period_en: z.string().max(120).optional(),
  period_date: z.string().regex(DATE).optional(),
});

export class ContentParseError extends Error {
  readonly file: string;

  constructor(file: string, message: string) {
    super(message);
    this.name = "ContentParseError";
    this.file = file;
  }
}

function asDateString(value: unknown): unknown {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString().slice(0, 10);
  }
  return value;
}

function asBoolean(value: unknown): unknown {
  if (value === "true") return true;
  if (value === "false") return false;
  return value;
}

function trimString(value: unknown): unknown {
  return typeof value === "string" ? value.trim() : value;
}

function splitBody(body: string): { bodyPt: string; bodyZh: string; bodyEn: string } {
  const markers: { lang: "zh" | "en"; index: number; length: number }[] = [];
  for (const match of body.matchAll(/^:::(zh|en)[ \t]*$/gm)) {
    if (match.index === undefined) continue;
    markers.push({
      lang: match[1] === "en" ? "en" : "zh",
      index: match.index,
      length: match[0].length,
    });
  }
  if (markers.length === 0) {
    return { bodyPt: body.trim(), bodyZh: "", bodyEn: "" };
  }

  const sections = { bodyZh: "", bodyEn: "" };
  for (let index = 0; index < markers.length; index += 1) {
    const marker = markers[index];
    const start = marker.index + marker.length;
    const end = index + 1 < markers.length ? markers[index + 1].index : body.length;
    const text = body.slice(start, end).trim();
    if (marker.lang === "zh") sections.bodyZh = text;
    else sections.bodyEn = text;
  }

  return {
    bodyPt: body.slice(0, markers[0].index).trim(),
    bodyZh: sections.bodyZh,
    bodyEn: sections.bodyEn,
  };
}

function issueMessage(error: z.ZodError): string {
  return error.issues
    .map((issue) => {
      const pathLabel = issue.path.length > 0 ? issue.path.join(".") : "frontmatter";
      return `${pathLabel}: ${issue.message}`;
    })
    .join("; ");
}

export function parseContent(
  raw: string,
  options: { filePath: string; kind: DocumentKind },
): ParsedDocument {
  const fileLabel = options.filePath;
  let parsed: matter.GrayMatterFile<string>;
  try {
    parsed = matter(raw);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid front matter";
    throw new ContentParseError(fileLabel, message);
  }

  const data = parsed.data ?? {};
  const prepared = {
    ...data,
    slug: trimString(data.slug),
    title_pt: trimString(data.title_pt),
    title_zh: trimString(data.title_zh),
    title_en: trimString(data.title_en),
    author_pt: trimString(data.author_pt),
    author_zh: trimString(data.author_zh),
    author_en: trimString(data.author_en),
    period_pt: trimString(data.period_pt),
    period_zh: trimString(data.period_zh),
    period_en: trimString(data.period_en),
    status: trimString(data.status),
    sample: asBoolean(data.sample),
    effective_date: asDateString(data.effective_date),
    period_date: asDateString(data.period_date),
  };

  const result = frontmatterSchema.safeParse(prepared);
  if (!result.success) {
    throw new ContentParseError(fileLabel, issueMessage(result.error));
  }

  const expectedSlug = path.basename(fileLabel).replace(/\.markdown$|\.md$/i, "");
  if (result.data.slug !== expectedSlug) {
    throw new ContentParseError(
      fileLabel,
      `slug "${result.data.slug}" must match the file name "${expectedSlug}"`,
    );
  }

  const { bodyPt, bodyZh, bodyEn } = splitBody(parsed.content);
  if (!bodyPt) {
    throw new ContentParseError(
      fileLabel,
      "Portuguese body is required before the :::zh marker",
    );
  }
  if (bodyPt.length > 100_000 || bodyZh.length > 100_000 || bodyEn.length > 100_000) {
    throw new ContentParseError(fileLabel, "Body exceeds 100000 characters");
  }

  if (options.kind === "policy" && !result.data.effective_date) {
    throw new ContentParseError(
      fileLabel,
      "effective_date is required for policies (YYYY-MM-DD)",
    );
  }
  if (options.kind === "performance" && (!result.data.period_pt || !result.data.period_date)) {
    throw new ContentParseError(
      fileLabel,
      "period_pt and period_date are required for performance posts",
    );
  }

  const roles = [...new Set(result.data.roles)];

  return {
    slug: result.data.slug,
    kind: options.kind,
    titlePt: result.data.title_pt,
    titleZh: result.data.title_zh,
    titleEn: result.data.title_en,
    bodyPt,
    bodyZh,
    bodyEn,
    status: result.data.status,
    roles,
    sample: result.data.sample,
    authorPt: result.data.author_pt,
    authorZh: result.data.author_zh,
    authorEn: result.data.author_en,
    effectiveDate: options.kind === "policy" ? (result.data.effective_date ?? null) : null,
    periodPt: options.kind === "performance" ? (result.data.period_pt ?? null) : null,
    periodZh: options.kind === "performance" ? (result.data.period_zh ?? null) : null,
    periodEn: options.kind === "performance" ? (result.data.period_en ?? null) : null,
    periodDate: options.kind === "performance" ? (result.data.period_date ?? null) : null,
    sourceFile: fileLabel,
  };
}

export function parseContentFile(filePath: string, kind: DocumentKind): ParsedDocument {
  const raw = fs.readFileSync(filePath, "utf8");
  return parseContent(raw, { filePath, kind });
}

export function contentHash(doc: Omit<ParsedDocument, "sourceFile">): string {
  const payload = {
    authorEn: doc.authorEn,
    authorPt: doc.authorPt,
    authorZh: doc.authorZh,
    bodyEn: doc.bodyEn,
    bodyPt: doc.bodyPt,
    bodyZh: doc.bodyZh,
    effectiveDate: doc.effectiveDate ?? "",
    kind: doc.kind,
    periodDate: doc.periodDate ?? "",
    periodEn: doc.periodEn ?? "",
    periodPt: doc.periodPt ?? "",
    periodZh: doc.periodZh ?? "",
    roles: [...doc.roles].sort(),
    sample: doc.sample,
    slug: doc.slug,
    status: doc.status,
    titleEn: doc.titleEn,
    titlePt: doc.titlePt,
    titleZh: doc.titleZh,
  };
  return createHash("sha256").update(JSON.stringify(payload)).digest("hex");
}

export function assertDocumentKind(value: string): DocumentKind {
  if ((DOCUMENT_KINDS as readonly string[]).includes(value)) {
    return value as DocumentKind;
  }
  throw new Error(`Unknown document kind: ${value}`);
}
