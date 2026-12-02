export const TARGET_ROLES = [
  "supervisor",
  "senior_leader",
  "leader",
  "acting_leader",
] as const;

export type TargetRole = (typeof TARGET_ROLES)[number];

export const STATUSES = ["draft", "published", "archived"] as const;
export type Status = (typeof STATUSES)[number];

export const APP_ROLES = ["admin", "editor", "viewer"] as const;
export type AppRole = (typeof APP_ROLES)[number];

export const DOCUMENT_KINDS = ["policy", "performance"] as const;
export type DocumentKind = (typeof DOCUMENT_KINDS)[number];

export function isTargetRole(value: string): value is TargetRole {
  return (TARGET_ROLES as readonly string[]).includes(value);
}

export function isStatus(value: string): value is Status {
  return (STATUSES as readonly string[]).includes(value);
}

export function isAppRole(value: string): value is AppRole {
  return (APP_ROLES as readonly string[]).includes(value);
}

export function isDocumentKind(value: string): value is DocumentKind {
  return (DOCUMENT_KINDS as readonly string[]).includes(value);
}

export function listPath(kind: DocumentKind): string {
  return kind === "policy" ? "/policies" : "/performance";
}

export function documentPath(kind: DocumentKind, slug: string): string {
  return `${listPath(kind)}/${slug}`;
}
