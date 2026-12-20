"use client";

import { Button } from "@/components/ui/button";
import { SiteFooter } from "@/components/public/site-footer";
import { SiteHeader } from "@/components/public/site-header";
import { Icon } from "@/components/ui/icon";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <>
      <SiteHeader mode="notfound" />
      <main
        id="main-content"
        className="mx-auto flex min-h-[60vh] max-w-[720px] flex-col items-center justify-center px-7 py-16 text-center"
      >
        <span
          className="mb-4 grid size-12 place-items-center rounded-[4px] border-[1.5px] border-error bg-error-soft text-error"
          aria-hidden="true"
        >
          <Icon name="alert" />
        </span>
        <h1 className="mb-2 mt-0 font-display text-[clamp(2rem,4.6vw,2.85rem)] font-semibold leading-[1.08] tracking-[-0.025em]">
          Katalog sedang tersendat
        </h1>
        <p className="mb-6 mt-0 max-w-[46ch] text-sm leading-[1.6] text-ink-soft">
          Data lapak belum bisa dimuat. Periksa koneksi lalu coba lagi.
        </p>
        <Button variant="primary" onClick={reset}>
          <Icon name="refresh" />
          Coba lagi
        </Button>
      </main>
      <SiteFooter />
    </>
  );
}
