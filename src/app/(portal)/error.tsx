"use client";

import { Button } from "@/components/ui/button";

export default function PortalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-lg rounded-xl bg-card p-6 ring-1 ring-foreground/10" role="alert">
      <h1 className="text-xl font-semibold">Não foi possível carregar esta página</h1>
      <p className="mt-2 text-sm text-muted-foreground">无法加载此页面。</p>
      <Button type="button" className="mt-4 h-10 px-3" onClick={() => reset()}>
        Tentar novamente / 重试
      </Button>
    </div>
  );
}
