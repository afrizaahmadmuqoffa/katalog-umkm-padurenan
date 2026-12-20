import Link from "next/link";
import { buttonClasses } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";

export function NotFoundContent() {
  return (
    <main
      id="main-content"
      className="public-main route-enter min-h-[calc(100vh-var(--header-height)-200px)] animate-route-in"
      tabIndex={-1}
    >
      <div className="notfound-wrap mx-auto flex max-w-[660px] flex-col items-center px-7 pb-[100px] pt-[74px] text-center">
        <p className="notfound-code mb-3 mt-0 font-display text-[clamp(4.25rem,10vw,6rem)] font-semibold leading-[0.9] tracking-[-0.04em] text-primary">
          404
        </p>
        <h1 className="notfound-title mb-3 mt-0 font-display text-[clamp(2rem,4.6vw,2.85rem)] font-semibold leading-[1.08] tracking-[-0.025em]">
          Benangnya putus di sini.
        </h1>
        <p className="mb-6 mt-0 max-w-[42ch] text-ink-soft">
          Halaman yang kamu cari tidak ada, sudah dihapus, atau belum dipublikasikan. Kembali
          ke katalog untuk melihat lapak yang tersedia.
        </p>
        <Link href="/" className={buttonClasses("primary")}>
          <Icon name="arrow-left" />
          Kembali ke katalog
        </Link>
      </div>
    </main>
  );
}
