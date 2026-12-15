import { SiteFooter } from "@/components/public/site-footer";
import { SiteHeader } from "@/components/public/site-header";

export default function Loading() {
  return (
    <>
      <SiteHeader mode="notfound" />
      <main
        id="main-content"
        aria-busy="true"
        aria-live="polite"
        className="mx-auto flex min-h-[60vh] max-w-[720px] flex-col items-center justify-center px-7 py-16 text-center"
      >
        <span
          aria-hidden="true"
          className="mb-4 size-9 animate-spin-slow rounded-full border-[3px] border-primary border-r-transparent"
        />
        <p className="m-0 text-sm font-bold text-ink-soft">Memuat katalog...</p>
      </main>
      <SiteFooter />
    </>
  );
}
