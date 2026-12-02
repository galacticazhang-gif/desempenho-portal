import Link from "next/link";
import { DocumentCard } from "@/components/document-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TARGET_ROLES, isTargetRole, listPath, type DocumentKind } from "@/lib/domain";
import { listDocuments } from "@/lib/documents";
import { resultCountLabel } from "@/lib/format";
import { getDictionary } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";

function one(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export async function DocumentListPage({
  kind,
  searchParams,
}: {
  kind: DocumentKind;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const params = await searchParams;
  const query = one(params.q).trim().slice(0, 120);
  const roleValue = one(params.role);
  const role = isTargetRole(roleValue) ? roleValue : null;
  const documents = listDocuments({
    kind,
    role,
    query,
    publishedOnly: true,
  });
  const title = kind === "policy" ? dict.kind.policyFull : dict.kind.performanceFull;
  const blurb = kind === "policy" ? dict.kind.policyBlurb : dict.kind.performanceBlurb;
  const filtered = Boolean(query || role);
  const action = listPath(kind);

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <header className="max-w-3xl">
        <p className="text-xs font-medium tracking-wide text-primary uppercase">
          {kind === "policy" ? dict.nav.policies : dict.nav.performance}
        </p>
        <h1 className="doc-title mt-1 text-3xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">{blurb}</p>
      </header>
      <form
        method="get"
        action={action}
        className="grid gap-3 rounded-xl bg-card p-4 ring-1 ring-foreground/10 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.8fr)_auto] lg:items-end"
      >
        <div className="flex flex-col gap-1.5 sm:col-span-2 lg:col-span-1">
          <Label htmlFor="q">{dict.list.search}</Label>
          <Input
            id="q"
            name="q"
            type="search"
            defaultValue={query}
            placeholder={dict.list.searchPlaceholder}
            className="h-10 bg-background"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="role">{dict.list.role}</Label>
          <select id="role" name="role" defaultValue={role ?? ""} className="field-select">
            <option value="">{dict.list.allRoles}</option>
            {TARGET_ROLES.map((item) => (
              <option key={item} value={item}>
                {dict.roles[item]}
              </option>
            ))}
          </select>
        </div>
        <Button type="submit" className="h-10 px-4">
          {dict.list.apply}
        </Button>
      </form>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {resultCountLabel(locale, kind, documents.length)}
        </p>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          {filtered ? (
            <Link href={action} className="font-medium text-primary underline-offset-4 hover:underline">
              {dict.list.clear}
            </Link>
          ) : null}
        </div>
      </div>
      {documents.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border bg-card px-4 py-10 text-center text-sm text-muted-foreground">
          {filtered ? dict.list.emptyFiltered : dict.list.empty}
        </p>
      ) : (
        <div className="grid gap-3">
          {documents.map((doc) => (
            <DocumentCard key={doc.slug} doc={doc} locale={locale} dict={dict} />
          ))}
        </div>
      )}
    </div>
  );
}
