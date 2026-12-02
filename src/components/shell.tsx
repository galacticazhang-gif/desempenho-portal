import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { LanguageSwitcher } from "@/components/language-switcher";
import { DesktopNav, MobileNav, type PortalNavItem } from "@/components/portal-nav";
import type { Dictionary, Locale } from "@/lib/i18n";

export function Shell({
  locale,
  dict,
  children,
}: {
  locale: Locale;
  dict: Dictionary;
  children: ReactNode;
}) {
  const items: PortalNavItem[] = [
    { href: "/", label: dict.nav.home, icon: "home" },
    { href: "/policies", label: dict.nav.policies, icon: "policy" },
    { href: "/performance", label: dict.nav.performance, icon: "performance" },
  ];

  return (
    <div className="min-h-full">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground md:flex">
        <div className="px-3 pt-5 pb-4">
          <Link href="/" className="block rounded-lg px-3 py-2">
            <span className="block text-xl font-semibold tracking-tight">{dict.appName}</span>
            <span className="mt-1 block text-xs text-sidebar-foreground/75">{dict.tagline}</span>
          </Link>
        </div>
        <DesktopNav items={items} label={dict.nav.primary} />
        <div className="border-t border-sidebar-border p-4">
          <p className="text-xs text-sidebar-foreground/75">{dict.header.place}</p>
        </div>
      </aside>
      <div className="flex min-h-full flex-col md:pl-64">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-border bg-background/95 px-4 py-3 backdrop-blur md:px-8">
          <MobileNav
            items={items}
            appName={dict.appName}
            tagline={dict.tagline}
            menuLabel={dict.nav.menu}
            navLabel={dict.nav.primary}
          />
          <p className="hidden text-sm text-muted-foreground md:block">{dict.header.place}</p>
          <div className="ml-auto">
            <Suspense fallback={<div className="h-9 w-28" />}>
              <LanguageSwitcher
                locale={locale}
                groupLabel={dict.language.group}
                portugueseLabel={dict.language.pt}
                chineseLabel={dict.language.zh}
              />
            </Suspense>
          </div>
        </header>
        <main id="conteudo" className="flex-1 px-4 py-6 md:px-8 md:py-8">
          {children}
        </main>
        <footer className="border-t border-border px-4 py-4 text-xs leading-5 text-muted-foreground md:px-8">
          <p>{dict.footer.timezone}</p>
          <p className="mt-1">{dict.footer.samples}</p>
        </footer>
      </div>
    </div>
  );
}
