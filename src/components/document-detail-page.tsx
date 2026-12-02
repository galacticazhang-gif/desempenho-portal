import Link from "next/link";
import { notFound } from "next/navigation";
import { CommentSection } from "@/components/comment-section";
import { RoleList, SampleBadge, StatusBadge } from "@/components/chips";
import { MarkdownView } from "@/components/markdown-view";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { listCommentThreads } from "@/lib/comments";
import { listPath, type DocumentKind } from "@/lib/domain";
import { getDocument } from "@/lib/documents";
import { formatDateOnly, formatDateTime, formatMessage } from "@/lib/format";
import { getDictionary, pickText } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";

function one(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export async function DocumentDetailPage({
  kind,
  params,
  searchParams,
}: {
  kind: DocumentKind;
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const { slug } = await params;
  const query = await searchParams;
  const doc = getDocument(slug);
  if (!doc || doc.kind !== kind || doc.status !== "published") notFound();

  const title = pickText(locale, doc.titlePt, doc.titleZh);
  const body = pickText(locale, doc.bodyPt, doc.bodyZh);
  const author = pickText(locale, doc.authorPt, doc.authorZh);
  const period = pickText(locale, doc.periodPt ?? "", doc.periodZh ?? "");
  const comments = listCommentThreads(doc.slug);
  const notice = one(query.notice);
  const noticeText =
    notice === "published"
      ? dict.detail.noticePublished
      : notice === "unpublished"
        ? dict.detail.noticeUnpublished
        : notice === "archived"
          ? dict.detail.noticeArchived
          : notice === "restored"
            ? dict.detail.noticeRestored
            : notice === "comment"
              ? dict.comments.noticePosted
              : notice === "hidden"
                ? dict.comments.noticeHidden
                : notice === "deleted"
                  ? dict.comments.noticeDeleted
                  : "";

  return (
    <article className="mx-auto w-full max-w-3xl">
      <nav className="text-sm text-muted-foreground">
        <Link href={listPath(kind)} className="hover:text-foreground hover:underline">
          {kind === "policy" ? dict.kind.policyFull : dict.kind.performanceFull}
        </Link>
      </nav>
      <header className="mt-3">
        <div className="flex flex-wrap items-center gap-2">
          {doc.sample ? <SampleBadge label={dict.list.sample} /> : null}
          <StatusBadge status={doc.status} label={dict.status[doc.status]} />
          <span className="text-xs text-muted-foreground">
            {formatMessage(dict.detail.version, { n: doc.version })}
          </span>
        </div>
        <h1 className="doc-title mt-3 text-3xl leading-tight font-semibold tracking-tight md:text-4xl">
          {title.text}
        </h1>
        <RoleList roles={doc.roles} dict={dict} />
        <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-muted-foreground">{dict.detail.author}</dt>
            <dd className="font-medium">{author.text || dict.detail.unknownAuthor}</dd>
          </div>
          {doc.kind === "policy" && doc.effectiveDate ? (
            <div>
              <dt className="text-muted-foreground">{dict.detail.effective}</dt>
              <dd className="font-medium">
                <time dateTime={doc.effectiveDate}>{formatDateOnly(doc.effectiveDate, locale)}</time>
              </dd>
            </div>
          ) : null}
          {doc.kind === "performance" && (period.text || doc.periodDate) ? (
            <div>
              <dt className="text-muted-foreground">{dict.detail.period}</dt>
              <dd className="font-medium">
                {period.text}
                {doc.periodDate ? (
                  <span className="text-muted-foreground">
                    {" "}
                    (
                    <time dateTime={doc.periodDate}>{formatDateOnly(doc.periodDate, locale)}</time>
                    )
                  </span>
                ) : null}
              </dd>
            </div>
          ) : null}
          <div>
            <dt className="text-muted-foreground">{dict.detail.updated}</dt>
            <dd className="font-medium">
              <time dateTime={doc.updatedAt}>{formatDateTime(doc.updatedAt, locale)}</time>
            </dd>
          </div>
          {doc.status === "published" && doc.publishedAt ? (
            <div>
              <dt className="text-muted-foreground">{dict.detail.publishedAt}</dt>
              <dd className="font-medium">
                <time dateTime={doc.publishedAt}>{formatDateTime(doc.publishedAt, locale)}</time>
              </dd>
            </div>
          ) : null}
        </dl>
      </header>
      {noticeText ? (
        <Alert className="mt-5" role="status">
          <AlertDescription>{noticeText}</AlertDescription>
        </Alert>
      ) : null}
      {doc.sample ? (
        <Alert className="mt-5 border-amber-800/30 bg-amber-50 text-amber-950">
          <AlertDescription className="text-amber-950">{dict.detail.sample}</AlertDescription>
        </Alert>
      ) : null}
      {body.fallback ? (
        <p className="mt-6 text-sm text-muted-foreground">{dict.detail.fallback}</p>
      ) : null}
      <div className="mt-6" lang={body.fallback ? (locale === "zh" ? "pt" : "zh-Hans") : undefined}>
        <MarkdownView source={body.text} />
      </div>
      <CommentSection
        slug={doc.slug}
        locale={locale}
        dict={dict}
        comments={comments}
        canComment
        commentError={one(query.commentError) === "1"}
      />
    </article>
  );
}
