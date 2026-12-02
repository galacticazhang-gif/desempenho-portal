import type { DocumentKind } from "@/lib/domain";

const DISPLAY_LOCALE = "en-GB";

export function fold(value: string): string {
  return value
    .toLocaleLowerCase("en")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
}

export function formatMessage(
  template: string,
  vars: Record<string, string | number>,
): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    vars[key] === undefined ? "" : String(vars[key]),
  );
}

export function formatDateOnly(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) return isoDate;
  const date = new Date(
    Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12),
  );
  return new Intl.DateTimeFormat(DISPLAY_LOCALE, {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat(DISPLAY_LOCALE, {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Africa/Luanda",
  }).format(date);
}

export function excerpt(markdown: string, max = 180): string {
  const text = markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/^>\s?/gm, "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/[*_`~]/g, "")
    .replace(/\|/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > 80 ? cut.slice(0, lastSpace) : cut).trim()}…`;
}

export function commentCountLabel(count: number): string {
  return count === 1 ? "1 comment" : `${count} comments`;
}

export function resultCountLabel(kind: DocumentKind, count: number): string {
  if (kind === "policy") return count === 1 ? "1 policy" : `${count} policies`;
  return count === 1 ? "1 performance update" : `${count} performance updates`;
}

export function publishedCountLabel(kind: DocumentKind, count: number): string {
  if (kind === "policy") {
    return count === 1 ? "1 published policy" : `${count} published policies`;
  }
  return count === 1 ? "1 published update" : `${count} published updates`;
}

export function initials(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return "?";
  if (/[\u3400-\u9fff]/.test(trimmed)) return trimmed[0] ?? "?";
  const parts = trimmed.split(/\s+/).slice(0, 2);
  return parts.map((part) => part[0] ?? "").join("").toLocaleUpperCase("en");
}
