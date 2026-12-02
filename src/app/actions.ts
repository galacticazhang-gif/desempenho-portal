"use server";

import { notFound, redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { addComment } from "@/lib/comments";
import { documentPath } from "@/lib/domain";
import { getDocument } from "@/lib/documents";

export async function postComment(formData: FormData) {
  const slug = String(formData.get("slug") || "");
  const document = getDocument(slug);
  if (!document || document.status !== "published") notFound();
  const path = documentPath(document.kind, document.slug);
  const parentRaw = String(formData.get("parentId") || "").trim();
  const result = addComment({
    slug,
    authorName: String(formData.get("authorName") || ""),
    body: String(formData.get("body") || ""),
    parentId: parentRaw || null,
  });
  revalidatePath(path);
  if (!result.ok) {
    redirect(`${path}?commentError=1#comments`);
  }
  redirect(`${path}?notice=comment#comments`);
}
