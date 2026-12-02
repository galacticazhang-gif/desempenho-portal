import type { Status, TargetRole } from "@/lib/domain";

export type Dictionary = {
  appName: string;
  tagline: string;
  nav: {
    skip: string;
    primary: string;
    home: string;
    policies: string;
    performance: string;
    menu: string;
  };
  header: { place: string };
  footer: { timezone: string; samples: string };
  roles: Record<TargetRole, string>;
  status: Record<Status, string>;
  kind: {
    policy: string;
    performance: string;
    policyFull: string;
    performanceFull: string;
    policyBlurb: string;
    performanceBlurb: string;
  };
  home: {
    title: string;
    intro: string;
    viewAll: string;
    recentPolicies: string;
    recentPerformance: string;
    emptyRecent: string;
  };
  list: {
    search: string;
    searchPlaceholder: string;
    role: string;
    allRoles: string;
    apply: string;
    clear: string;
    empty: string;
    emptyFiltered: string;
    sample: string;
  };
  detail: {
    version: string;
    author: string;
    effective: string;
    period: string;
    updated: string;
    publishedAt: string;
    sample: string;
    untitled: string;
    missingEnglish: string;
    unknownAuthor: string;
    noticePublished: string;
    noticeUnpublished: string;
    noticeArchived: string;
    noticeRestored: string;
  };
  comments: {
    title: string;
    closed: string;
    writeTitle: string;
    name: string;
    anonymous: string;
    placeholder: string;
    submit: string;
    reply: string;
    replyPlaceholder: string;
    replySubmit: string;
    empty: string;
    error: string;
    noticePosted: string;
    noticeHidden: string;
    noticeDeleted: string;
  };
  errors: {
    notFoundTitle: string;
    notFoundBody: string;
    home: string;
    pageTitle: string;
    pageBody: string;
    retry: string;
  };
  loading: string;
  meta: {
    home: string;
    policies: string;
    performance: string;
  };
};

export const dictionary: Dictionary = {
  appName: "Desempenho",
  tagline: "Policies and results",
  nav: {
    skip: "Skip to content",
    primary: "Primary",
    home: "Home",
    policies: "Policies",
    performance: "Results",
    menu: "Open menu",
  },
  header: { place: "Internal portal · Luanda" },
  footer: {
    timezone: "Dates and times use Luanda time (WAT, UTC+1).",
    samples:
      "Items marked Example are demonstration text. They are not Angolan labor law and they are not official policy.",
  },
  roles: {
    supervisor: "Supervisor",
    senior_leader: "Senior Leader",
    leader: "Leader",
    acting_leader: "Acting Leader",
  },
  status: {
    draft: "Draft",
    published: "Published",
    archived: "Archived",
  },
  kind: {
    policy: "Policies",
    performance: "Results",
    policyFull: "Performance policies",
    performanceFull: "Performance results",
    policyBlurb:
      "Internal performance guidance for local leadership roles: goals, coaching, review cycles, and coverage. Role names filter the list. They do not control access.",
    performanceBlurb:
      "Performance and activity updates for the same roles, with a period and comments.",
  },
  home: {
    title: "Policies and results",
    intro:
      "Published performance policies and performance updates for Supervisor, Senior Leader, Leader, and Acting Leader. Filter by role, read the text, and leave a comment. No sign-in is required.",
    viewAll: "View all",
    recentPolicies: "Recent policies",
    recentPerformance: "Recent results",
    emptyRecent: "Nothing is published yet.",
  },
  list: {
    search: "Search",
    searchPlaceholder: "Title or text",
    role: "Role",
    allRoles: "All roles",
    apply: "Filter",
    clear: "Clear filters",
    empty: "Nothing is in this section yet.",
    emptyFiltered: "Nothing matches these filters.",
    sample: "Example",
  },
  detail: {
    version: "Version {n}",
    author: "Author",
    effective: "Effective",
    period: "Period",
    updated: "Updated",
    publishedAt: "Published",
    sample:
      "Example. Demonstration text — not Angolan labor law and not an official policy.",
    untitled: "Untitled",
    missingEnglish: "English text for this item has not been added yet.",
    unknownAuthor: "No author listed",
    noticePublished: "Item published. Readers can open it and comment.",
    noticeUnpublished: "Publication withdrawn. The item is a draft again.",
    noticeArchived: "Item archived.",
    noticeRestored: "Item restored to draft.",
  },
  comments: {
    title: "Comments",
    closed: "New comments are available once the item is published.",
    writeTitle: "Comment",
    name: "Name (optional)",
    anonymous: "Visitor",
    placeholder: "Write a comment",
    submit: "Post comment",
    reply: "Reply",
    replyPlaceholder: "Write a reply",
    replySubmit: "Post reply",
    empty: "No comments yet.",
    error: "Write a comment of up to 4000 characters.",
    noticePosted: "Comment posted.",
    noticeHidden: "Comment visibility updated.",
    noticeDeleted: "Comment deleted.",
  },
  errors: {
    notFoundTitle: "We could not find this item",
    notFoundBody: "This address does not exist, or the item is not published.",
    home: "Back to home",
    pageTitle: "This page could not be loaded",
    pageBody: "Something went wrong while loading this page.",
    retry: "Try again",
  },
  loading: "Loading…",
  meta: {
    home: "Home",
    policies: "Performance policies",
    performance: "Performance results",
  },
};

export function getDictionary(): Dictionary {
  return dictionary;
}

export function visibleTitle(titleEn: string): string {
  const title = titleEn.trim();
  return title || dictionary.detail.untitled;
}
