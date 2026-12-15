"use client";

import { RawArt } from "@/components/art/art";
import { lostThread } from "@/components/art/pixel-art";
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
        <div className="mb-5 w-[160px]" aria-hidden="true">
          <RawArt html={lostThread()} />
        </div>
        <h1 className="mb-2 mt-0 font-display text-[clamp(2rem,5vw,3rem)] font-normal leading-none">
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
