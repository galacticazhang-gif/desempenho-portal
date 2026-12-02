"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChartColumn, House, Menu, ScrollText } from "lucide-react";
import { cn } from "@/lib/utils";

export type PortalNavItem = {
  href: string;
  label: string;
  icon: "home" | "policy" | "performance";
};

const icons = {
  home: House,
  policy: ScrollText,
  performance: ChartColumn,
};

function activeHref(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function DesktopNav({
  items,
  label,
}: {
  items: PortalNavItem[];
  label: string;
}) {
  const pathname = usePathname();
  return (
    <nav aria-label={label} className="flex flex-1 flex-col gap-1 px-3">
      {items.map((item) => {
        const Icon = icons[item.icon];
        const active = activeHref(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-foreground",
              active &&
                "bg-sidebar-accent text-sidebar-foreground shadow-[inset_3px_0_0_0_var(--sidebar-primary)]",
            )}
          >
            <Icon aria-hidden="true" className="size-4" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function MobileNav({
  items,
  appName,
  tagline,
  menuLabel,
  navLabel,
}: {
  items: PortalNavItem[];
  appName: string;
  tagline: string;
  menuLabel: string;
  navLabel: string;
}) {
  const pathname = usePathname();
  return (
    <details className="relative md:hidden">
      <summary
        aria-label={menuLabel}
        className="flex size-10 cursor-pointer list-none items-center justify-center rounded-lg border border-border bg-card [&::-webkit-details-marker]:hidden"
      >
        <Menu aria-hidden="true" className="size-4" />
      </summary>
      <div className="absolute top-12 left-0 z-40 w-72 rounded-xl border border-sidebar-border bg-sidebar p-3 text-sidebar-foreground shadow-lg">
        <p className="px-3 pt-1 text-base font-semibold">{appName}</p>
        <p className="px-3 pb-2 text-xs text-sidebar-foreground/70">{tagline}</p>
        <nav aria-label={navLabel} className="flex flex-col gap-1">
          {items.map((item) => {
            const Icon = icons[item.icon];
            const active = activeHref(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-sidebar-foreground/85 hover:bg-sidebar-accent",
                  active && "bg-sidebar-accent text-sidebar-foreground",
                )}
              >
                <Icon aria-hidden="true" className="size-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </details>
  );
}
