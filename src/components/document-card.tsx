import Link from "next/link";
import { RoleList, SampleBadge, StatusBadge } from "@/components/chips";
import { documentPath } from "@/lib/domain";
import {
  commentCountLabel,
  excerpt,
  formatDateOnly,
  formatMessage,
} from "@/lib/format";
import { pickText, type Dictionary, type Locale } from "@/lib/i18n";
import type { DocumentRecord } from "@/lib/types";
import { cn } from "@/lib/utils";

export function DocumentCard({
  doc,
  locale,
  dict,
}: {
  doc: DocumentRecord;
  locale: Locale;
  dict: Dictionary;
}) {
  const title = pickText(locale, doc.titlePt, doc.titleZh);
  const body = pickText(locale, doc.bodyPt, doc.bodyZh);
  const period = pickText(locale, doc.periodPt ?? "", doc.periodZh ?? "");
  const when =
    doc.kind === "policy" && doc.effectiveDate
      ? `${dict.detail.effective}: ${formatDateOnly(doc.effectiveDate, locale)}`
      : period.text
        ? `${dict.detail.period}: ${period.text}`
        : "";

  return (
    <article
      className={cn(
        "rounded-xl bg-card shadow-sm ring-1 ring-foreground/10",
        doc.status === "draft" && "ring-amber-700/50",
      )}
    >
      <Link
        href={documentPath(doc.kind, doc.slug)}
        className="block rounded-xl p-4 transition-colors hover:bg-muted/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <div className="flex flex-wrap items-center gap-2">
          {doc.sample ? <SampleBadge label={dict.list.sample} /> : null}
          <StatusBadge status={doc.status} label={dict.status[doc.status]} />
          <span className="text-xs text-muted-foreground">
            {formatMessage(dict.detail.version, { n: doc.version })}
          </span>
        </div>
        <h2 className="doc-title mt-2 text-xl leading-snug font-semibold text-foreground">
          {title.text}
        </h2>
        {body.text ? (
          <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted-foreground">
            {excerpt(body.text)}
          </p>
        ) : null}
        <RoleList roles={doc.roles} dict={dict} />
        <p className="mt-3 text-xs text-muted-foreground">
          {when}
          {when ? " · " : null}
          {commentCountLabel(locale, doc.commentCount)}
        </p>
      </Link>
    </article>
  );
}
