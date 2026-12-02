import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { getDictionary } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { cn } from "@/lib/utils";

export default async function NotFound() {
  const dict = getDictionary(await getLocale());
  return (
    <div className="mx-auto max-w-lg">
      <h1 className="text-2xl font-semibold">{dict.errors.notFoundTitle}</h1>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">{dict.errors.notFoundBody}</p>
      <Link href="/" className={cn(buttonVariants(), "mt-4 h-10 px-3")}>
        {dict.errors.home}
      </Link>
    </div>
  );
}
