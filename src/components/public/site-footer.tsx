export function SiteFooter() {
  return (
    <footer className="site-footer border-t-[3px] border-dashed border-accent bg-ink px-7 pb-[30px] pt-[38px] text-[#F5E7D2]">
      <div className="footer-inner mx-auto flex max-w-[1180px] items-start justify-between gap-7">
        <div className="footer-brand flex max-w-[480px] items-start gap-3">
          <div>
            <h2 className="mb-[5px] mt-0 text-[15px] font-black text-paper">
              Katalog UMKM Bordir dan Konveksi Desa Padurenan
            </h2>
            <p className="m-0 text-[13px] leading-[1.6] text-[#D8C4A9]">
              Satu tempat untuk menemukan lapak bordir dan konveksi warga Desa Padurenan.
            </p>
          </div>
        </div>
        <div className="footer-meta text-right text-xs leading-[1.7] text-[#D8C4A9]">
          <span>&copy; {new Date().getFullYear()} Desa Padurenan</span>
        </div>
      </div>
    </footer>
  );
}
