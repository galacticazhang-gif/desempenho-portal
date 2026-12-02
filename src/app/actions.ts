"use server";

import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { addComment } from "@/lib/comments";
import { documentPath } from "@/lib/domain";
import { getDocument } from "@/lib/documents";
import { safeReturnPath } from "@/lib/format";
import { LOCALE_COOKIE } from "@/lib/locale";

export async function setLocale(formData: FormData) {
  const locale = formData.get("locale") === "zh" ? "zh" : "pt";
  const jar = await cookies();
  jar.set(LOCALE_COOKIE, locale, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
  redirect(safeReturnPath(String(formData.get("returnTo") || "/")));
}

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
    redirect(`${path}?commentError=1#comentarios`);
  }
  redirect(`${path}?notice=comment#comentarios`);
}
