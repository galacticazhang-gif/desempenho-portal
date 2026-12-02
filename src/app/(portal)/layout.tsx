import { Shell } from "@/components/shell";
import { getDictionary } from "@/lib/i18n";

export const instant = false;

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return <Shell dict={getDictionary()}>{children}</Shell>;
}
