import { DocumentListPage } from "@/components/document-list-page";
import { getDictionary } from "@/lib/i18n";

export const instant = false;

export async function generateMetadata() {
  const dict = getDictionary();
  return { title: { absolute: `${dict.meta.performance} · ${dict.appName}` } };
}

export default function PerformancePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return <DocumentListPage kind="performance" searchParams={searchParams} />;
}
