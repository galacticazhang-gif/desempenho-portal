"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { setLocale } from "@/app/actions";
import { Button } from "@/components/ui/button";
import type { Locale } from "@/lib/i18n";

export function LanguageSwitcher({
  locale,
  groupLabel,
  portugueseLabel,
  chineseLabel,
}: {
  locale: Locale;
  groupLabel: string;
  portugueseLabel: string;
  chineseLabel: string;
}) {
  const pathname = usePathname();
  const search = useSearchParams();
  const query = search.toString();
  const returnTo = query ? `${pathname}?${query}` : pathname;

  return (
    <div className="flex items-center gap-1" role="group" aria-label={groupLabel}>
      <LocaleButton
        locale="pt"
        current={locale}
        label="PT"
        accessibleLabel={portugueseLabel}
        returnTo={returnTo}
      />
      <LocaleButton
        locale="zh"
        current={locale}
        label="中文"
        accessibleLabel={chineseLabel}
        returnTo={returnTo}
      />
    </div>
  );
}

function LocaleButton({
  locale,
  current,
  label,
  accessibleLabel,
  returnTo,
}: {
  locale: Locale;
  current: Locale;
  label: string;
  accessibleLabel: string;
  returnTo: string;
}) {
  const active = locale === current;
  return (
    <form action={setLocale}>
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="returnTo" value={returnTo} />
      <Button
        type="submit"
        size="sm"
        variant={active ? "default" : "outline"}
        aria-pressed={active}
        aria-label={accessibleLabel}
        className="h-9 min-w-12 px-3"
      >
        {label}
      </Button>
    </form>
  );
}
