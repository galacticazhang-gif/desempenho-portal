import { postComment } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { formatDateTime, initials } from "@/lib/format";
import type { Dictionary, Locale } from "@/lib/i18n";
import type { CommentNode } from "@/lib/types";

export function CommentSection({
  slug,
  locale,
  dict,
  comments,
  canComment,
  commentError,
}: {
  slug: string;
  locale: Locale;
  dict: Dictionary;
  comments: CommentNode[];
  canComment: boolean;
  commentError: boolean;
}) {
  return (
    <section id="comentarios" className="mt-10 scroll-mt-32" aria-labelledby="comentarios-titulo">
      <h2 id="comentarios-titulo" className="text-xl font-semibold">
        {dict.comments.title}
      </h2>
      {commentError ? (
        <p
          role="alert"
          className="mt-3 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          {dict.comments.error}
        </p>
      ) : null}
      {comments.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">{dict.comments.empty}</p>
      ) : (
        <ol className="mt-4 space-y-4">
          {comments.map((comment) => (
            <li key={comment.id} className="rounded-xl bg-card p-4 ring-1 ring-foreground/10">
              <CommentBody comment={comment} locale={locale} dict={dict} />
              {canComment ? (
                <details className="mt-3">
                  <summary className="inline-flex min-h-10 cursor-pointer list-none items-center rounded-lg px-3 text-sm font-medium text-primary hover:bg-muted [&::-webkit-details-marker]:hidden">
                    {dict.comments.reply}
                  </summary>
                  <div className="mt-2">
                    <CommentForm
                      slug={slug}
                      parentId={comment.id}
                      label={dict.comments.reply}
                      nameLabel={dict.comments.name}
                      anonymous={dict.comments.anonymous}
                      placeholder={dict.comments.replyPlaceholder}
                      submitLabel={dict.comments.replySubmit}
                    />
                  </div>
                </details>
              ) : null}
              {comment.replies.length > 0 ? (
                <ol className="mt-4 space-y-3 border-l border-border pl-4">
                  {comment.replies.map((reply) => (
                    <li key={reply.id} className="rounded-lg bg-muted/40 p-3">
                      <CommentBody comment={reply} locale={locale} dict={dict} />
                    </li>
                  ))}
                </ol>
              ) : null}
            </li>
          ))}
        </ol>
      )}
      <div className="mt-6">
        {canComment ? (
          <CommentForm
            slug={slug}
            label={dict.comments.writeTitle}
            nameLabel={dict.comments.name}
            anonymous={dict.comments.anonymous}
            placeholder={dict.comments.placeholder}
            submitLabel={dict.comments.submit}
          />
        ) : (
          <p className="text-sm text-muted-foreground">{dict.comments.closed}</p>
        )}
      </div>
    </section>
  );
}

function CommentBody({
  comment,
  locale,
  dict,
}: {
  comment: CommentNode | CommentNode["replies"][number];
  locale: Locale;
  dict: Dictionary;
}) {
  const name = comment.authorName.trim() || dict.comments.anonymous;
  return (
    <article aria-label={name}>
      <header className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <span
          aria-hidden="true"
          className="inline-flex size-7 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary"
        >
          {initials(name)}
        </span>
        <span className="font-medium">{name}</span>
        <time className="text-xs text-muted-foreground" dateTime={comment.createdAt}>
          {formatDateTime(comment.createdAt, locale)}
        </time>
      </header>
      <p className="mt-2 text-sm leading-6 whitespace-pre-wrap">{comment.body}</p>
    </article>
  );
}

function CommentForm({
  slug,
  parentId,
  label,
  nameLabel,
  anonymous,
  placeholder,
  submitLabel,
}: {
  slug: string;
  parentId?: string;
  label: string;
  nameLabel: string;
  anonymous: string;
  placeholder: string;
  submitLabel: string;
}) {
  const fieldId = parentId ? `resposta-${parentId}` : "novo-comentario";
  return (
    <form action={postComment} className="space-y-2">
      <input type="hidden" name="slug" value={slug} />
      {parentId ? <input type="hidden" name="parentId" value={parentId} /> : null}
      <div className="space-y-1.5">
        <label htmlFor={`${fieldId}-name`} className="text-sm font-medium">
          {nameLabel}
        </label>
        <Input
          id={`${fieldId}-name`}
          name="authorName"
          maxLength={80}
          placeholder={anonymous}
          className="h-10 bg-card"
        />
      </div>
      <div className="space-y-1.5">
        <label htmlFor={fieldId} className="text-sm font-medium">
          {label}
        </label>
        <Textarea
          id={fieldId}
          name="body"
          required
          maxLength={4000}
          placeholder={placeholder}
          className="min-h-24 bg-card"
        />
      </div>
      <Button type="submit" className="h-10 px-3">
        {submitLabel}
      </Button>
    </form>
  );
}
