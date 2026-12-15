import Link from "next/link";
import { RawArt } from "@/components/art/art";
import { lostThread } from "@/components/art/pixel-art";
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
        <div className="notfound-art mb-[26px] w-[230px]" aria-hidden="true">
          <RawArt html={lostThread()} />
        </div>
        <p className="notfound-code mb-1.5 mt-0 font-pixel text-[13px] tracking-[0.08em] text-primary">
          404
        </p>
        <h1 className="notfound-title mb-3 mt-0 font-display text-[clamp(2.5rem,6vw,3.6rem)] font-normal leading-[0.95]">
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
