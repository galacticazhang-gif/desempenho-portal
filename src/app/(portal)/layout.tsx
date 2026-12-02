import { Shell } from "@/components/shell";
import { getDictionary } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";

export const instant = false;

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  return (
    <Shell locale={locale} dict={dict}>
      {children}
    </Shell>
  );
}
