import Link from "next/link";
import { DocumentCard } from "@/components/document-card";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { countByStatus, listDocuments } from "@/lib/documents";
import { publishedCountLabel } from "@/lib/format";
import { getDictionary } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";

export const instant = false;

export async function generateMetadata() {
  const dict = getDictionary(await getLocale());
  return { title: { absolute: `${dict.meta.home} · ${dict.appName}` } };
}

export default async function HomePage() {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const policies = listDocuments({
    kind: "policy",
    publishedOnly: true,
    limit: 4,
  });
  const performance = listDocuments({
    kind: "performance",
    publishedOnly: true,
    limit: 4,
  });
  const policyCounts = countByStatus("policy");
  const performanceCounts = countByStatus("performance");

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
      <header className="max-w-3xl">
        <p className="text-xs font-medium tracking-wide text-primary uppercase">
          {dict.header.place}
        </p>
        <h1 className="doc-title mt-1 text-3xl font-semibold tracking-tight md:text-4xl">
          {dict.home.title}
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">{dict.home.intro}</p>
      </header>
      <section className="grid gap-4 md:grid-cols-2" aria-label={dict.nav.primary}>
        <ModuleCard
          href="/policies"
          title={dict.kind.policyFull}
          description={dict.kind.policyBlurb}
          count={publishedCountLabel(locale, "policy", policyCounts.published)}
          viewAll={dict.home.viewAll}
        />
        <ModuleCard
          href="/performance"
          title={dict.kind.performanceFull}
          description={dict.kind.performanceBlurb}
          count={publishedCountLabel(locale, "performance", performanceCounts.published)}
          viewAll={dict.home.viewAll}
        />
      </section>
      <Recent
        title={dict.home.recentPolicies}
        href="/policies"
        viewAll={dict.home.viewAll}
        empty={dict.home.emptyRecent}
        locale={locale}
        dict={dict}
        documents={policies}
      />
      <Recent
        title={dict.home.recentPerformance}
        href="/performance"
        viewAll={dict.home.viewAll}
        empty={dict.home.emptyRecent}
        locale={locale}
        dict={dict}
        documents={performance}
      />
    </div>
  );
}

function ModuleCard({
  href,
  title,
  description,
  count,
  viewAll,
}: {
  href: string;
  title: string;
  description: string;
  count: string;
  viewAll: string;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">{title}</CardTitle>
        <CardDescription className="leading-6">{description}</CardDescription>
      </CardHeader>
      <CardContent className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium">{count}</p>
        <Link href={href} className="text-sm font-medium text-primary underline-offset-4 hover:underline">
          {viewAll}
        </Link>
      </CardContent>
    </Card>
  );
}

function Recent({
  title,
  href,
  viewAll,
  empty,
  locale,
  dict,
  documents,
}: {
  title: string;
  href: string;
  viewAll: string;
  empty: string;
  locale: Awaited<ReturnType<typeof getLocale>>;
  dict: ReturnType<typeof getDictionary>;
  documents: Awaited<ReturnType<typeof listDocuments>>;
}) {
  return (
    <section className="space-y-3">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-lg font-semibold">{title}</h2>
        <Link href={href} className="text-sm font-medium text-primary underline-offset-4 hover:underline">
          {viewAll}
        </Link>
      </div>
      {documents.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
          {empty}
        </p>
      ) : (
        <div className="grid gap-3">
          {documents.map((doc) => (
            <DocumentCard key={doc.slug} doc={doc} locale={locale} dict={dict} />
          ))}
        </div>
      )}
    </section>
  );
}
