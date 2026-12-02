import { getDictionary } from "@/lib/i18n";

export default function Loading() {
  const dict = getDictionary();
  return (
    <div className="mx-auto w-full max-w-5xl space-y-4" aria-busy="true" aria-live="polite">
      <p className="text-sm text-muted-foreground">{dict.loading}</p>
      <div className="h-8 w-56 animate-pulse rounded-md bg-muted" />
      <div className="h-28 animate-pulse rounded-xl bg-muted" />
      <div className="h-28 animate-pulse rounded-xl bg-muted" />
    </div>
  );
}
