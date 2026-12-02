import { DocumentListPage } from "@/components/document-list-page";
import { getDictionary } from "@/lib/i18n";

export const instant = false;

export async function generateMetadata() {
  const dict = getDictionary();
  return { title: { absolute: `${dict.meta.policies} · ${dict.appName}` } };
}

export default function PoliciesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return <DocumentListPage kind="policy" searchParams={searchParams} />;
}
