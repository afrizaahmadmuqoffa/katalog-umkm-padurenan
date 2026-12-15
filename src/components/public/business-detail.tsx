import Link from "next/link";
import type { Business } from "@/types";
import { SiteHeader } from "./site-header";
import { SiteFooter } from "./site-footer";
import { BusinessPhoto } from "./business-photo";
import { CategoryChips } from "./category-chips";
import { Icon } from "@/components/ui/icon";
import { isValidMapsUrl, normalizePhone } from "@/lib/utils";

export function BusinessDetail({ business }: { business: Business }) {
  const hasWhatsapp =
    Boolean(business.whatsapp_number) &&
    Boolean(normalizePhone(business.phone || business.whatsapp_number));
  const hasMaps = Boolean(business.maps_url) && isValidMapsUrl(business.maps_url);
  const hasActions = hasWhatsapp || hasMaps;

  return (
    <>
      <SiteHeader mode="detail" />
      <main
        id="main-content"
        className="public-main min-h-[calc(100vh-var(--header-height)-200px)] animate-route-in"
        tabIndex={-1}
      >
        <div className="detail-wrap mx-auto max-w-[1060px] px-7 pb-20 pt-[30px]">
          <Link
            href="/"
            className="back-link mb-5 inline-flex min-h-11 items-center gap-[7px] rounded-[4px] py-0 pl-1 pr-2.5 text-sm font-black text-ink-soft no-underline hover:bg-surface hover:text-ink"
          >
            <Icon name="arrow-left" size="16" />
            Kembali ke katalog
          </Link>
          <div className="detail-shell grid grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)] items-start gap-11">
            <div className="detail-photo relative rounded-[5px] border-2 border-ink bg-paper p-3 shadow-soft">
              <div className="detail-photo-frame relative aspect-[4/3] overflow-hidden rounded-[2px] border-[1.5px] border-dashed border-border bg-surface">
                <BusinessPhoto
                  photoUrl={business.photo_url}
                  name={business.name}
                  className="h-full w-full object-cover"
                  sizes="(max-width: 760px) 100vw, 50vw"
                />
              </div>
              <span className="detail-photo-tag absolute -bottom-[15px] left-[26px] inline-flex items-center gap-[7px] rounded-[2px] border-[1.5px] border-ink bg-accent px-3 py-[7px] text-[10.5px] font-black uppercase tracking-[0.1em] text-ink shadow-[0_4px_10px_rgba(59,42,30,0.12)]">
                <Icon name="store" size="16" />
                Lapak warga
              </span>
            </div>

            <div className="detail-info min-w-0 pt-1.5">
              {business.categories.length > 0 && (
                <div className="detail-tags mb-3.5 flex flex-wrap gap-[7px]">
                  <CategoryChips categories={business.categories} />
                </div>
              )}
              <h1 className="detail-title mb-3.5 mt-0 font-display text-[clamp(2.7rem,5.6vw,4.15rem)] font-normal leading-[0.92] tracking-[0.002em] text-ink">
                {business.name}
              </h1>
              {business.description && (
                <p className="detail-desc mb-6 mt-0 max-w-[58ch] text-base leading-[1.7] text-ink-soft">
                  {business.description}
                </p>
              )}
              {business.address && (
                <div className="detail-facts grid gap-3.5 border-b-[1.5px] border-t-[1.5px] border-dashed border-border py-5">
                  <div className="detail-fact flex items-start gap-3">
                    <span
                      className="fact-icon grid size-[38px] shrink-0 place-items-center rounded-[3px] border-[1.5px] border-border bg-surface text-primary"
                      aria-hidden="true"
                    >
                      <Icon name="map-pin" />
                    </span>
                    <div>
                      <span className="fact-label mb-px block text-[10.5px] font-black uppercase tracking-[0.1em] text-ink-soft">
                        Alamat lapak
                      </span>
                      <p className="fact-value m-0 text-[14.5px] font-bold leading-[1.5] text-ink">
                        {business.address}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {hasActions ? (
                <>
                  <div className="action-stack mt-6 grid gap-2.5">
                    {hasWhatsapp && (
                      <a
                        className="action-btn action-btn--primary relative flex min-h-[58px] items-center gap-[13px] rounded-[4px] border-2 border-primary-hover bg-primary py-[7px] pl-2 pr-4 text-paper no-underline shadow-[0_2px_8px_rgba(59,42,30,0.12)] transition-[transform,background-color,box-shadow] duration-150 hover:-translate-y-0.5 hover:bg-primary-hover hover:shadow-[0_6px_16px_rgba(59,42,30,0.12)] active:translate-y-px"
                        href={`https://wa.me/${business.whatsapp_number}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <span className="action-icon grid size-[42px] shrink-0 place-items-center rounded-[3px] border-[1.5px] border-[rgba(255,253,246,0.3)] bg-[rgba(255,253,246,0.14)] text-paper">
                          <Icon name="whatsapp" />
                        </span>
                        <span className="action-copy flex min-w-0 flex-1 flex-col">
                          <span className="action-title text-[14.5px] font-black leading-[1.25]">
                            Hubungi lewat WhatsApp
                          </span>
                          <span className="action-sub text-[11.5px] font-bold leading-[1.35] text-[rgba(255,253,246,0.9)]">
                            {business.phone || ""}
                          </span>
                        </span>
                        <span className="action-arrow opacity-70">
                          <Icon name="arrow-up-right" size="16" />
                        </span>
                      </a>
                    )}
                    {hasMaps && (
                      <a
                        className="action-btn relative flex min-h-[58px] items-center gap-[13px] rounded-[4px] border-2 border-ink bg-paper py-[7px] pl-2 pr-4 no-underline shadow-[0_2px_8px_rgba(59,42,30,0.12)] transition-[transform,background-color,box-shadow] duration-150 hover:-translate-y-0.5 hover:shadow-[0_6px_16px_rgba(59,42,30,0.12)] active:translate-y-px"
                        href={business.maps_url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <span className="action-icon grid size-[42px] shrink-0 place-items-center rounded-[3px] border-[1.5px] border-border bg-surface text-primary">
                          <Icon name="map" />
                        </span>
                        <span className="action-copy flex min-w-0 flex-1 flex-col">
                          <span className="action-title text-[14.5px] font-black leading-[1.25]">
                            Buka di Google Maps
                          </span>
                          <span className="action-sub text-[11.5px] font-bold leading-[1.35] text-ink-soft">
                            Lihat lokasi lapak
                          </span>
                        </span>
                        <span className="action-arrow opacity-70">
                          <Icon name="arrow-up-right" size="16" />
                        </span>
                      </a>
                    )}
                  </div>
                  <p className="detail-note mt-[18px] flex items-start gap-[9px] rounded-[3px] border-[1.5px] border-dashed border-border bg-surface px-3.5 py-3 text-[12.5px] leading-[1.5] text-ink-soft">
                    <Icon name="info" size="16" className="mt-px text-secondary-dark" />
                    <span>
                      Tombol menghubungkan langsung ke pemilik usaha. Transaksi dilakukan
                      di luar katalog desa.
                    </span>
                  </p>
                </>
              ) : (
                <p className="detail-note mt-[18px] flex items-start gap-[9px] rounded-[3px] border-[1.5px] border-dashed border-border bg-surface px-3.5 py-3 text-[12.5px] leading-[1.5] text-ink-soft">
                  <Icon name="info" size="16" className="mt-px text-secondary-dark" />
                  <span>
                    Lapak ini belum mencantumkan kontak atau lokasi. Silakan cek kembali
                    nanti.
                  </span>
                </p>
              )}
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
