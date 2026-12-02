import Link from "next/link";
import { RoleList, SampleBadge, StatusBadge } from "@/components/chips";
import { documentPath } from "@/lib/domain";
import { commentCountLabel, excerpt, formatDateOnly, formatMessage } from "@/lib/format";
import { visibleTitle, type Dictionary } from "@/lib/i18n";
import type { DocumentRecord } from "@/lib/types";
import { cn } from "@/lib/utils";

export function DocumentCard({ doc, dict }: { doc: DocumentRecord; dict: Dictionary }) {
  const title = visibleTitle(doc.titleEn);
  const body = doc.bodyEn.trim();
  const period = (doc.periodEn ?? "").trim();
  const when =
    doc.kind === "policy" && doc.effectiveDate
      ? `${dict.detail.effective}: ${formatDateOnly(doc.effectiveDate)}`
      : period
        ? `${dict.detail.period}: ${period}`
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
        <h2 className="doc-title mt-2 text-xl leading-snug font-semibold text-foreground">{title}</h2>
        {body ? (
          <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted-foreground">{excerpt(body)}</p>
        ) : null}
        <RoleList roles={doc.roles} dict={dict} />
        <p className="mt-3 text-xs text-muted-foreground">
          {when}
          {when ? " · " : null}
          {commentCountLabel(doc.commentCount)}
        </p>
      </Link>
    </article>
  );
}
