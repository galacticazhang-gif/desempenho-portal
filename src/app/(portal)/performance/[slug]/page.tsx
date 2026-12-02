import type { Metadata } from "next";
import { DocumentDetailPage } from "@/components/document-detail-page";
import { getDocument } from "@/lib/documents";
import { getDictionary, visibleTitle } from "@/lib/i18n";

export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const dict = getDictionary();
  const doc = getDocument(slug);
  if (!doc || doc.kind !== "performance" || doc.status !== "published") {
    return { title: dict.errors.notFoundTitle };
  }
  return {
    title: { absolute: `${visibleTitle(doc.titleEn)} · ${dict.appName}` },
  };
}

export default function PerformanceDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return <DocumentDetailPage kind="performance" params={params} searchParams={searchParams} />;
}
