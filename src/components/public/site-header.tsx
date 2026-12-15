import Link from "next/link";

const NAV_LINK =
  "nav-link inline-flex min-h-11 items-center rounded-[4px] px-3.5 text-sm font-extrabold text-ink-soft no-underline transition-colors duration-150 hover:bg-surface hover:text-ink";

export function SiteHeader({ mode }: { mode: "home" | "detail" | "notfound" }) {
  return (
    <header className="site-header sticky top-0 z-50 h-[var(--header-height)] border-b-[1.5px] border-border bg-cream">
      <div className="header-inner mx-auto flex h-full max-w-[1180px] items-center justify-between gap-6 px-7">
        <Link
          href="/"
          aria-label="Katalog UMKM Desa Padurenan, kembali ke beranda"
          className="brand inline-flex min-h-11 items-center no-underline"
        >
          <span className="brand-copy flex flex-col gap-px leading-[1.2]">
            <span className="brand-title text-[15px] font-black tracking-[0.01em]">
              Katalog UMKM
            </span>
            <span className="brand-sub text-[11px] font-extrabold uppercase tracking-[0.14em] text-ink-soft">
              Desa Padurenan
            </span>
          </span>
        </Link>
        <nav className="public-nav flex items-center gap-1.5" aria-label="Navigasi utama">
          {mode === "home" ? (
            <a href="#daftar-lapak" className={NAV_LINK}>
              Lapak warga
            </a>
          ) : (
            <Link href="/" className={NAV_LINK}>
              Katalog
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
