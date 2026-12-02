import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { getDictionary } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export default function NotFound() {
  const dict = getDictionary();
  return (
    <main id="content" className="mx-auto flex min-h-full max-w-lg flex-col justify-center px-6 py-16">
      <h1 className="text-2xl font-semibold">{dict.errors.notFoundTitle}</h1>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">{dict.errors.notFoundBody}</p>
      <Link href="/" className={cn(buttonVariants(), "mt-4 h-10 w-fit px-3")}>
        {dict.errors.home}
      </Link>
    </main>
  );
}
