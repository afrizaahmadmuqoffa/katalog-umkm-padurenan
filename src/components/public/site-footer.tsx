import Image from "next/image";

export function SiteFooter() {
  return (
    <footer className="site-footer border-t-[3px] border-dashed border-accent bg-ink px-7 pb-[30px] pt-[38px] text-[#F5E7D2]">
      <div className="footer-inner mx-auto flex max-w-[1180px] items-start justify-between gap-7">
        <div className="footer-brand flex max-w-[480px] items-start gap-3">
          <Image
            src="/logo_umku.png"
            alt="Logo Universitas Muhammadiyah Kudus"
            width={56}
            height={56}
            className="h-14 w-14 shrink-0 object-contain"
          />
          <div className="min-w-0">
            <h2 className="mb-1 mt-0 text-[15px] font-black text-paper">KABORNAN</h2>
            <p className="m-0 text-[11px] font-extrabold uppercase tracking-[0.08em] text-accent-soft">
              Katalog Bordir dan Konveksi Desa Padurenan
            </p>
            <p className="mb-0 mt-2 text-[13px] leading-[1.6] text-[#D8C4A9]">
              Satu tempat untuk menemukan UMKM bordir dan konveksi warga Desa Padurenan.
            </p>
          </div>
        </div>
        <div className="footer-meta text-right text-xs leading-[1.7] text-[#D8C4A9]">
          <span>&copy; KKN UMKU 2026 &middot; Afriza Ahmad Muqoffa</span>
        </div>
      </div>
    </footer>
  );
}
