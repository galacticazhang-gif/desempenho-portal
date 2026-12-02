import type { DocumentKind } from "@/lib/domain";
import type { Locale } from "@/lib/i18n";

const INTL_LOCALE: Record<Locale, string> = {
  pt: "pt-AO",
  zh: "zh-CN",
};

export function fold(value: string): string {
  return value
    .toLocaleLowerCase("pt")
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

export function formatDateOnly(isoDate: string, locale: Locale): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) return isoDate;
  const date = new Date(
    Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12),
  );
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function formatDateTime(iso: string, locale: Locale): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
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

export function commentCountLabel(locale: Locale, count: number): string {
  if (locale === "zh") return `${count} 条评论`;
  return count === 1 ? "1 comentário" : `${count} comentários`;
}

export function resultCountLabel(
  locale: Locale,
  kind: DocumentKind,
  count: number,
): string {
  if (locale === "zh") {
    return kind === "policy" ? `${count} 项政策` : `${count} 条业绩`;
  }
  if (kind === "policy") return count === 1 ? "1 política" : `${count} políticas`;
  return count === 1 ? "1 resultado" : `${count} resultados`;
}

export function publishedCountLabel(
  locale: Locale,
  kind: DocumentKind,
  count: number,
): string {
  if (locale === "zh") {
    return kind === "policy" ? `${count} 项已发布` : `${count} 条已发布`;
  }
  if (kind === "policy") {
    return count === 1 ? "1 publicada" : `${count} publicadas`;
  }
  return count === 1 ? "1 publicado" : `${count} publicados`;
}

export function initials(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return "?";
  if (/[\u3400-\u9fff]/.test(trimmed)) return trimmed[0] ?? "?";
  const parts = trimmed.split(/\s+/).slice(0, 2);
  return parts.map((part) => part[0] ?? "").join("").toLocaleUpperCase("pt");
}

export function safeReturnPath(value: string): string {
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) {
    return "/";
  }
  return value;
}
