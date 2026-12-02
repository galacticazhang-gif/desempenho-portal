"use client";

import { Button } from "@/components/ui/button";
import { getDictionary } from "@/lib/i18n";

export default function PortalError({ reset }: { error: Error; reset: () => void }) {
  const dict = getDictionary();
  return (
    <div className="mx-auto max-w-lg rounded-xl bg-card p-6 ring-1 ring-foreground/10" role="alert">
      <h1 className="text-xl font-semibold">{dict.errors.pageTitle}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{dict.errors.pageBody}</p>
      <Button type="button" className="mt-4 h-10 px-3" onClick={() => reset()}>
        {dict.errors.retry}
      </Button>
    </div>
  );
}
