import type { DocumentKind, Status, TargetRole } from "@/lib/domain";

export type DocumentRecord = {
  slug: string;
  kind: DocumentKind;
  titlePt: string;
  titleZh: string;
  bodyPt: string;
  bodyZh: string;
  status: Status;
  version: number;
  sample: boolean;
  authorPt: string;
  authorZh: string;
  effectiveDate: string | null;
  periodPt: string | null;
  periodZh: string | null;
  periodDate: string | null;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
  roles: TargetRole[];
  commentCount: number;
};

export type CommentRecord = {
  id: string;
  subjectSlug: string;
  parentId: string | null;
  body: string;
  hidden: boolean;
  createdAt: string;
  authorName: string;
};

export type CommentNode = CommentRecord & {
  replies: CommentRecord[];
};

export type ParsedDocument = {
  slug: string;
  kind: DocumentKind;
  titlePt: string;
  titleZh: string;
  bodyPt: string;
  bodyZh: string;
  status: Status;
  roles: TargetRole[];
  sample: boolean;
  authorPt: string;
  authorZh: string;
  effectiveDate: string | null;
  periodPt: string | null;
  periodZh: string | null;
  periodDate: string | null;
  sourceFile: string;
};
