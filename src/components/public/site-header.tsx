import Link from "next/link";

const NAV_LINK =
  "nav-link inline-flex min-h-11 items-center rounded-[4px] px-3.5 text-sm font-extrabold text-ink-soft no-underline transition-colors duration-150 hover:bg-surface hover:text-ink";

export function SiteHeader({ mode }: { mode: "home" | "detail" | "notfound" }) {
  return (
    <header className="site-header sticky top-0 z-50 h-[var(--header-height)] border-b-[1.5px] border-border bg-cream">
      <div className="header-inner mx-auto flex h-full max-w-[1180px] items-center justify-between gap-6 px-7">
        <Link
          href="/"
          aria-label="KABORNAN, Katalog Bordir dan Konveksi Desa Padurenan, kembali ke beranda"
          className="brand inline-flex min-h-11 flex-col items-start justify-center gap-0.5 no-underline"
        >
          <span className="brand-title text-[15px] font-black tracking-[0.01em]">
            KABORNAN
          </span>
          <span className="brand-sub">Katalog Bordir dan Konveksi Desa Padurenan</span>
        </Link>
        <nav className="public-nav flex items-center gap-1.5" aria-label="Navigasi utama">
          {mode === "home" ? (
            <a href="#daftar-lapak" className={NAV_LINK}>
              Daftar UMKM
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
