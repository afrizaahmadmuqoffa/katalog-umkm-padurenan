"use client";

import { useMemo, useRef, useState } from "react";
import type { Business, CategoryFilter } from "@/types";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { RawArt } from "@/components/art/art";
import { emptyBasket, hero, spoolMark } from "@/components/art/pixel-art";
import { BusinessCard } from "./business-card";
import { SiteHeader } from "./site-header";
import { SiteFooter } from "./site-footer";
import { Icon } from "@/components/ui/icon";
import { buttonClasses } from "@/components/ui/button";
import {
  categoryLabel,
  countByCategory,
  filterPublic,
  joinClasses,
  publishedBusinesses,
} from "@/lib/utils";

export function HomePage({
  initialQuery,
  initialCategory,
  businesses,
}: {
  initialQuery: string;
  initialCategory: CategoryFilter;
  businesses: Business[];
}) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState<CategoryFilter>(initialCategory);
  const inputRef = useRef<HTMLInputElement>(null);

  useDocumentTitle("Katalog UMKM Bordir dan Konveksi Desa Padurenan");

  const all = useMemo(() => publishedBusinesses(businesses), [businesses]);
  const filtered = useMemo(
    () => filterPublic(all, query, category),
    [all, query, category]
  );

  const chips = [
    { value: "semua" as const, label: "Semua", count: all.length },
    { value: "bordir" as const, label: "Bordir", count: countByCategory(businesses, "bordir") },
    {
      value: "konveksi" as const,
      label: "Konveksi",
      count: countByCategory(businesses, "konveksi"),
    },
  ];

  function syncUrl(nextQuery: string, nextCategory: CategoryFilter) {
    const params = new URLSearchParams();
    if (nextQuery.trim()) params.set("q", nextQuery.trim());
    if (nextCategory !== "semua") params.set("kategori", nextCategory);
    const next = params.toString() ? `/?${params.toString()}` : "/";
    window.history.replaceState(null, "", next);
  }

  function handleQuery(value: string) {
    setQuery(value);
    syncUrl(value, category);
  }

  function handleCategory(value: CategoryFilter) {
    setCategory(value);
    syncUrl(query, value);
  }

  function clearSearch() {
    setQuery("");
    syncUrl("", category);
    inputRef.current?.focus();
  }

  function resetFilters() {
    setQuery("");
    setCategory("semua");
    syncUrl("", "semua");
    inputRef.current?.focus();
  }

  const resultLive = `${filtered.length} lapak ditemukan${
    category !== "semua" ? ` kategori ${categoryLabel(category)}` : ""
  }${query ? ` dengan nama mengandung ${query}` : ""}.`;

  return (
    <>
      <SiteHeader mode="home" />
      <main
        id="main-content"
        className="public-main min-h-[calc(100vh-var(--header-height)-200px)] animate-route-in"
        tabIndex={-1}
      >
        <section className="hero mx-auto grid max-w-[1180px] grid-cols-[minmax(0,1.04fr)_minmax(0,0.96fr)] items-center gap-[52px] px-7 pb-7 pt-14" aria-labelledby="hero-title">
          <div className="hero-copy min-w-0">
            <div className="hero-sign relative rounded-[4px] border-2 border-ink bg-surface px-8 pb-7 pt-[30px] shadow-soft">
              <span className="sign-corner absolute -left-[5px] -top-[5px] z-[1] size-2 border-[1.5px] border-ink bg-accent" aria-hidden="true" />
              <span className="sign-corner absolute -right-[5px] -top-[5px] z-[1] size-2 border-[1.5px] border-ink bg-accent" aria-hidden="true" />
              <span className="sign-corner absolute -bottom-[5px] -left-[5px] z-[1] size-2 border-[1.5px] border-ink bg-accent" aria-hidden="true" />
              <span className="sign-corner absolute -bottom-[5px] -right-[5px] z-[1] size-2 border-[1.5px] border-ink bg-accent" aria-hidden="true" />
              <h1
                id="hero-title"
                className="hero-title m-0 font-pixel text-[clamp(2rem,4.4vw,3.35rem)] leading-[1.12] tracking-[-0.035em] text-ink"
              >
                PADURENAN
                <small className="mt-[18px] block font-display text-[clamp(2.35rem,5.4vw,4.1rem)] font-normal leading-[0.88] tracking-[0.005em] text-primary">
                  Bordir &amp; Konveksi
                </small>
                <span
                  className="hero-stitch mt-6 block h-0 origin-left animate-stitch-draw border-t-2 border-dashed border-primary"
                  aria-hidden="true"
                />
              </h1>
            </div>
            <p className="hero-lede mt-6 max-w-[54ch] text-[17px] leading-[1.65] text-ink-soft">
              Temukan perajin bordir dan konveksi warga Desa Padurenan. Cari lapak, buka
              ceritanya, lalu hubungi langsung.
            </p>

            <div className="search-block mt-[30px]">
              <label
                className="field-label mb-[7px] block text-xs font-black uppercase tracking-[0.09em] text-ink"
                htmlFor="search-input"
              >
                Cari nama usaha
              </label>
              <div className="search-field group relative flex items-center">
                <Icon
                  name="search"
                  className="search-icon pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-primary transition-transform duration-[180ms] group-focus-within:translate-x-[2px]"
                />
                <input
                  ref={inputRef}
                  className="search-input h-[58px] w-full rounded-[4px] border-2 border-ink bg-paper pl-12 pr-[54px] text-base font-bold text-ink shadow-[inset_0_2px_0_rgba(59,42,30,0.04)] transition-[border-color,box-shadow] duration-150 placeholder:font-semibold placeholder:text-[#7A6350] focus:border-primary focus:outline-[3px] focus:outline-offset-2 focus:outline-ink"
                  id="search-input"
                  type="search"
                  name="q"
                  value={query}
                  placeholder="Contoh: Melati, mukena, seragam"
                  autoComplete="off"
                  spellCheck={false}
                  onChange={(event) => handleQuery(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Escape" && query) {
                      event.preventDefault();
                      clearSearch();
                    }
                  }}
                />
                {query && (
                  <button
                    type="button"
                    className="search-clear absolute right-[7px] top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-[4px] text-ink-soft hover:bg-surface hover:text-ink"
                    aria-label="Bersihkan pencarian"
                    onClick={clearSearch}
                  >
                    <Icon name="x" />
                  </button>
                )}
              </div>
              <p className="search-hint mb-0 mt-[9px] text-[13px] text-ink-soft">
                Pencarian berdasarkan nama usaha. Bisa digabung dengan filter kategori.
              </p>
            </div>

            <div className="filter-block mt-[22px]">
              <div className="filter-scroll flex flex-wrap gap-2.5" role="group" aria-label="Filter kategori">
                {chips.map((chip) => {
                  const active = category === chip.value;
                  return (
                    <button
                      key={chip.value}
                      type="button"
                      className={joinClasses(
                        "filter-chip inline-flex min-h-11 items-center gap-[9px] rounded-[3px] border-[1.5px] px-[15px] text-sm font-extrabold transition-[background-color,color,transform] duration-150 active:translate-y-px",
                        active
                          ? "border-primary-hover bg-primary text-paper"
                          : "border-ink bg-surface text-ink hover:bg-paper"
                      )}
                      data-category={chip.value}
                      aria-pressed={active}
                      onClick={() => handleCategory(chip.value)}
                    >
                      {chip.label}
                      <span
                        className={joinClasses(
                          "filter-count inline-flex h-[22px] min-w-[22px] items-center justify-center rounded-[2px] px-1.5 text-[11px] font-black tabular-nums",
                          active ? "bg-[rgba(255,253,246,0.2)]" : "bg-[rgba(59,42,30,0.08)]"
                        )}
                      >
                        {chip.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="hero-art relative rounded-[5px] border-2 border-ink bg-paper p-3 shadow-soft">
            <div className="hero-art-frame aspect-[5/4] overflow-hidden rounded-[2px] border-[1.5px] border-dashed border-border bg-surface">
              <RawArt html={hero()} className="h-full w-full" />
            </div>
          </div>
        </section>

        <section className="catalog-section mx-auto max-w-[1180px] px-7 pb-20 pt-[52px]" id="daftar-lapak" aria-labelledby="catalog-title">
          <div className="section-head relative flex items-end justify-between gap-6 border-b-[1.5px] border-ink pb-[18px]">
            <div className="section-title-row flex min-w-0 items-center gap-3">
              <span className="section-spool block h-5 w-[18px] shrink-0" aria-hidden="true">
                <RawArt html={spoolMark()} className="h-full w-full" />
              </span>
              <h2
                id="catalog-title"
                className="section-title m-0 font-display text-[clamp(2rem,4vw,2.85rem)] font-normal leading-[0.95] tracking-[0.005em]"
              >
                Lapak warga
              </h2>
            </div>
            <p className="result-meta m-0 text-right text-sm font-bold text-ink-soft">
              Menampilkan <strong className="tabular-nums text-ink">{filtered.length}</strong>{" "}
              dari {all.length} lapak
              {query ? <> untuk &ldquo;{query}&rdquo;</> : null}
            </p>
          </div>
          <div id="lapak-results">
            {filtered.length === 0 ? (
              <div className="empty-state mt-7 flex flex-col items-center rounded-[5px] border-2 border-dashed border-border bg-paper px-7 pb-[52px] pt-12 text-center">
                <div className="empty-art mb-[22px] w-[180px]" aria-hidden="true">
                  <RawArt html={emptyBasket()} />
                </div>
                <h3 className="mb-2 mt-0 font-display text-[32px] font-normal leading-none">
                  Belum ada lapak yang cocok
                </h3>
                <p className="mb-5 mt-0 max-w-[44ch] text-[15px] text-ink-soft">
                  Coba kata kunci lain atau tampilkan semua kategori. Data yang belum
                  dipublikasikan belum tampil di katalog.
                </p>
                <div className="empty-actions flex flex-wrap justify-center gap-2.5">
                  <button
                    type="button"
                    className={buttonClasses("primary")}
                    onClick={resetFilters}
                  >
                    <Icon name="refresh" />
                    Tampilkan semua lapak
                  </button>
                </div>
              </div>
            ) : (
              <div className="lapak-grid mt-7 grid grid-cols-3 gap-6">
                {filtered.map((business) => (
                  <BusinessCard key={business.id} business={business} />
                ))}
              </div>
            )}
          </div>
          <p className="sr-only" id="results-status" aria-live="polite">
            {resultLive}
          </p>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
