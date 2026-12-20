"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import type { Business } from "@/types";
import type { AdminStatusFilter } from "@/types";
import { BusinessPhoto } from "@/components/public/business-photo";
import { CategoryChips } from "@/components/public/category-chips";
import { Button, buttonClasses } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Pagination } from "@/components/ui/pagination";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { useAdminActions } from "./use-admin-actions";
import {
  filterAdminBusinesses,
  joinClasses,
  missingFields,
  PAGE_SIZE,
  paginateItems,
} from "@/lib/utils";

const SEARCH_INPUT =
  "admin-search-input w-full min-h-[42px] rounded-[3px] border-[1.5px] border-border bg-cream py-2.5 pl-10 pr-[13px] text-[15px] font-semibold text-ink transition-[border-color,box-shadow,background-color] duration-150 placeholder:font-semibold placeholder:text-[#7A6350] hover:border-ink-soft focus:border-primary focus:bg-paper focus:outline-[3px] focus:outline-offset-2 focus:outline-ink";

function iconButtonClasses(variant: "default" | "danger" | "publish") {
  const hover =
    variant === "danger"
      ? "hover:border-error hover:bg-error-soft hover:text-error"
      : variant === "publish"
        ? "hover:border-success hover:bg-success-soft hover:text-success"
        : "hover:border-ink-soft hover:bg-surface hover:text-ink";
  return joinClasses(
    "icon-btn inline-grid size-11 place-items-center rounded-[3px] border-[1.5px] border-border bg-paper text-ink-soft transition-colors duration-150",
    hover
  );
}

function StatusBadge({ status }: { status: Business["status"] }) {
  const published = status === "published";
  return (
    <span
      className={joinClasses(
        "badge inline-flex min-h-[25px] items-center gap-[5px] rounded-[2px] border-[1.5px] px-2 text-[9.5px] font-black uppercase tracking-[0.08em] whitespace-nowrap",
        published
          ? "badge--published border-success bg-success-soft text-[#3F6230]"
          : "badge--draft border-ink-soft bg-surface text-ink-soft"
      )}
    >
      <span className="size-1.5 rounded-[1px] bg-current" aria-hidden="true" />
      {published ? "Published" : "Draft"}
    </span>
  );
}

function AdminRow({
  business,
  onPublish,
  onDelete,
}: {
  business: Business;
  onPublish: () => void;
  onDelete: () => void;
}) {
  const missing = missingFields(business);
  const complete = missing.length === 0;
  return (
    <tr className="transition-colors duration-150 hover:bg-[#FFF9EF] [&:last-child>td]:border-b-0">
      <td data-label="Usaha" className="border-b border-border px-3.5 py-[13px] align-middle">
        <div className="cell-business flex min-w-[220px] items-center gap-[11px]">
          <div className="table-thumb relative h-[42px] w-[54px] shrink-0 overflow-hidden rounded-[2px] border-[1.5px] border-ink bg-surface">
            <BusinessPhoto
              photoUrl={business.photo_url}
              name={business.name}
              className="h-full w-full object-cover"
              sizes="54px"
              compact
            />
          </div>
          <div className="cell-business-copy min-w-0">
            <strong className="block max-w-[250px] overflow-hidden text-ellipsis whitespace-nowrap text-[13.5px] font-black leading-[1.25]">
              {business.name}
            </strong>
            <span className="mt-0.5 block max-w-[250px] overflow-hidden text-ellipsis whitespace-nowrap text-[10.5px] font-bold text-ink-soft">
              /{business.slug}
            </span>
          </div>
        </div>
      </td>
      <td data-label="Kategori" className="border-b border-border px-3.5 py-[13px] align-middle">
        <span className="td-label hidden">Kategori</span>
        {business.categories.length ? (
          <div className="cat-list flex flex-wrap gap-1">
            <CategoryChips categories={business.categories} compact />
          </div>
        ) : (
          <span className="muted text-ink-soft">Belum diisi</span>
        )}
      </td>
      <td data-label="Status" className="border-b border-border px-3.5 py-[13px] align-middle">
        <span className="td-label hidden">Status</span>
        <StatusBadge status={business.status} />
      </td>
      <td data-label="Kelengkapan" className="border-b border-border px-3.5 py-[13px] align-middle">
        <span className="td-label hidden">Kelengkapan</span>
        {complete ? (
          <span className="completeness flex items-center gap-1.5 whitespace-nowrap text-[11.5px] font-extrabold text-ink-soft">
            <Icon name="check-circle" size="16" className="text-success" />
            Lengkap
          </span>
        ) : (
          <span
            className="completeness completeness--warn flex items-center gap-1.5 whitespace-nowrap text-[11.5px] font-extrabold text-[#7A5718]"
            title={`Belum diisi: ${missing.join(", ")}`}
          >
            <Icon name="alert-circle" size="16" className="text-warning" />
            Kurang {missing.length} field
          </span>
        )}
      </td>
      <td data-label="Aksi" className="border-b border-border px-3.5 py-[13px] align-middle">
        <div className="row-actions flex items-center justify-end gap-1">
          <Link
            className={iconButtonClasses("default")}
            href={`/admin/usaha/${encodeURIComponent(business.id)}/edit`}
            aria-label={`Edit ${business.name}`}
            title="Edit"
          >
            <Icon name="edit" />
          </Link>
          {business.status === "draft" && (
            <button
              type="button"
              className={iconButtonClasses("publish")}
              onClick={onPublish}
              aria-label={`Publikasikan ${business.name}`}
              title="Publikasikan"
            >
              <Icon name="send" />
            </button>
          )}
          <button
            type="button"
            className={iconButtonClasses("danger")}
            onClick={onDelete}
            aria-label={`Hapus ${business.name}`}
            title="Hapus"
          >
            <Icon name="trash" />
          </button>
        </div>
      </td>
    </tr>
  );
}

export function AdminList({ businesses }: { businesses: Business[] }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<AdminStatusFilter>("all");
  const [page, setPage] = useState(1);
  const searchRef = useRef<HTMLInputElement>(null);
  const { quickPublish, deleteBusinessFlow } = useAdminActions();

  useDocumentTitle("Daftar usaha â€” Ruang Kelola Padurenan");

  const filtered = useMemo(
    () => filterAdminBusinesses(businesses, query, status),
    [businesses, query, status]
  );
  const paged = useMemo(
    () => paginateItems(filtered, page, PAGE_SIZE),
    [filtered, page]
  );

  const counts = useMemo(
    () => ({
      all: businesses.length,
      published: businesses.filter((business) => business.status === "published").length,
      draft: businesses.filter((business) => business.status === "draft").length,
      incomplete: businesses.filter(
        (business) =>
          business.status === "published" && missingFields(business).length > 0
      ).length,
    }),
    [businesses]
  );

  const options: { value: AdminStatusFilter; label: string }[] = [
    { value: "all", label: "Semua" },
    { value: "published", label: "Published" },
    { value: "draft", label: "Draft" },
    { value: "incomplete", label: "Perlu dilengkapi" },
  ];

  function resetFilters() {
    setQuery("");
    setStatus("all");
    setPage(1);
    searchRef.current?.focus();
  }

  return (
    <>
      <div className="admin-breadcrumb mb-3 flex items-center gap-[7px] text-[11px] font-extrabold uppercase tracking-[0.08em] text-ink-soft">
        <span>Ruang kelola</span>
        <Icon name="chevron-right" size="12" />
        <span>Daftar usaha</span>
      </div>
      <div className="admin-title-row relative flex items-end justify-between gap-5 border-b-[1.5px] border-ink pb-5">
        <div>
          <h1 className="admin-title m-0 font-display text-[clamp(2rem,3.6vw,2.65rem)] font-semibold leading-[1.05] tracking-[-0.022em]">
            Daftar usaha
          </h1>
          <p className="admin-subtitle mb-0 mt-[5px] text-[13px] text-ink-soft">
            Kelola lapak yang tampil di katalog publik desa.
          </p>
        </div>
        <Link className={buttonClasses("primary", { className: "admin-list-cta" })} href="/admin/usaha/baru">
          <Icon name="plus" />
          Tambah usaha
        </Link>
      </div>

      <div className="stat-strip mt-6 grid grid-cols-3 gap-3.5">
        <div className="stat-card flex items-center gap-3.5 rounded-[4px] border-[1.5px] border-ink bg-surface px-4 py-3.5">
          <span
            className="stat-icon grid size-10 shrink-0 place-items-center rounded-[3px] border-[1.5px] border-ink bg-paper text-primary"
            aria-hidden="true"
          >
            <Icon name="check-circle" />
          </span>
          <div className="stat-copy">
            <strong className="num block font-body text-[28px] font-extrabold tabular-nums leading-none">
              {counts.published}
            </strong>
            <span className="mt-0.5 block text-[10.5px] font-black uppercase tracking-[0.08em] text-ink-soft">
              Published
            </span>
          </div>
        </div>
        <div className="stat-card flex items-center gap-3.5 rounded-[4px] border-[1.5px] border-ink bg-surface px-4 py-3.5">
          <span
            className="stat-icon stat-icon--draft grid size-10 shrink-0 place-items-center rounded-[3px] border-[1.5px] border-ink bg-paper text-ink-soft"
            aria-hidden="true"
          >
            <Icon name="edit" />
          </span>
          <div className="stat-copy">
            <strong className="num block font-body text-[28px] font-extrabold tabular-nums leading-none">
              {counts.draft}
            </strong>
            <span className="mt-0.5 block text-[10.5px] font-black uppercase tracking-[0.08em] text-ink-soft">
              Draft
            </span>
          </div>
        </div>
        <div className="stat-card flex items-center gap-3.5 rounded-[4px] border-[1.5px] border-ink bg-surface px-4 py-3.5">
          <span
            className="stat-icon stat-icon--warn grid size-10 shrink-0 place-items-center rounded-[3px] border-[1.5px] border-ink bg-paper text-warning"
            aria-hidden="true"
          >
            <Icon name="alert" />
          </span>
          <div className="stat-copy">
            <strong className="num block font-body text-[28px] font-extrabold tabular-nums leading-none">
              {counts.incomplete}
            </strong>
            <span className="mt-0.5 block text-[10.5px] font-black uppercase tracking-[0.08em] text-ink-soft">
              Perlu dilengkapi
            </span>
          </div>
        </div>
      </div>

      <div className="admin-toolbar mb-3.5 mt-[22px] flex flex-wrap items-center gap-3 rounded-[4px] border-[1.5px] border-border bg-paper p-3">
        <div className="admin-search relative min-w-[200px] flex-1 basis-[250px]">
          <Icon
            name="search"
            size="16"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft"
          />
          <input
            ref={searchRef}
            className={SEARCH_INPUT}
            id="admin-search"
            type="search"
            value={query}
            placeholder="Cari nama usaha"
            aria-label="Cari nama usaha di daftar admin"
            autoComplete="off"
            spellCheck={false}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(1);
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape" && query) {
                setQuery("");
                setPage(1);
              }
            }}
          />
        </div>
        <div className="status-filter flex max-w-full flex-wrap gap-1.5" role="group" aria-label="Filter status data">
          {options.map((option) => {
            const active = status === option.value;
            return (
              <button
                key={option.value}
                type="button"
                className={joinClasses(
                  "status-chip inline-flex min-h-11 items-center gap-1.5 rounded-[3px] border-[1.5px] px-[11px] text-xs font-extrabold transition-[background-color,border-color,color] duration-150",
                  active
                    ? "border-ink bg-ink text-paper"
                    : "border-border bg-cream text-ink-soft hover:border-ink-soft"
                )}
                onClick={() => {
                  setStatus(option.value);
                  setPage(1);
                }}
                aria-pressed={active}
              >
                {option.label}
                <span className="num tabular-nums">{counts[option.value]}</span>
              </button>
            );
          })}
        </div>
      </div>
      <p className="admin-count field-hint mb-2.5 mt-0 text-xs leading-[1.45] text-ink-soft">
        {paged.totalPages > 1
          ? `Menampilkan ${paged.startIndex}â€“${paged.endIndex} dari ${filtered.length} data usaha.`
          : `Menampilkan ${filtered.length} dari ${businesses.length} data usaha.`}
      </p>

      <div id="admin-table-region">
        {filtered.length === 0 ? (
          <div className="table-shell overflow-hidden rounded-[5px] border-[1.5px] border-ink bg-paper shadow-card">
            <div className="admin-empty flex flex-col items-center px-6 py-[54px] text-center">
              <span
                className="mb-4 grid size-12 place-items-center rounded-[4px] border-[1.5px] border-ink bg-surface text-primary"
                aria-hidden="true"
              >
                <Icon name="search" />
              </span>
              <h3 className="mb-1.5 mt-0 font-display text-[clamp(1.55rem,2.8vw,1.9rem)] font-semibold leading-[1.12] tracking-[-0.02em]">
                Tidak ada data yang cocok
              </h3>
              <p className="mb-[18px] mt-0 max-w-[40ch] text-[13px] text-ink-soft">
                Ubah kata pencarian atau filter status. Kamu juga bisa langsung menambah
                usaha baru.
              </p>
              <div className="empty-actions flex flex-wrap justify-center gap-2.5">
                <Button variant="secondary" onClick={resetFilters}>
                  <Icon name="refresh" />
                  Reset filter
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div className="table-shell overflow-hidden rounded-[5px] border-[1.5px] border-ink bg-paper shadow-card">
            <table className="admin-table w-full border-collapse text-[13px]">
              <thead>
                <tr>
                  <th scope="col" className="whitespace-nowrap border-b-[1.5px] border-ink bg-surface px-3.5 py-[11px] text-left text-[10px] font-black uppercase tracking-[0.1em] text-ink-soft">
                    Usaha
                  </th>
                  <th scope="col" className="whitespace-nowrap border-b-[1.5px] border-ink bg-surface px-3.5 py-[11px] text-left text-[10px] font-black uppercase tracking-[0.1em] text-ink-soft">
                    Kategori
                  </th>
                  <th scope="col" className="whitespace-nowrap border-b-[1.5px] border-ink bg-surface px-3.5 py-[11px] text-left text-[10px] font-black uppercase tracking-[0.1em] text-ink-soft">
                    Status
                  </th>
                  <th scope="col" className="whitespace-nowrap border-b-[1.5px] border-ink bg-surface px-3.5 py-[11px] text-left text-[10px] font-black uppercase tracking-[0.1em] text-ink-soft">
                    Kelengkapan
                  </th>
                  <th scope="col" className="th-actions whitespace-nowrap border-b-[1.5px] border-ink bg-surface px-3.5 py-[11px] text-right text-[10px] font-black uppercase tracking-[0.1em] text-ink-soft">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody>
                {paged.items.map((business) => (
                  <AdminRow
                    key={business.id}
                    business={business}
                    onPublish={() => quickPublish(business)}
                    onDelete={() => deleteBusinessFlow(business)}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination
          currentPage={paged.currentPage}
          totalPages={paged.totalPages}
          onPageChange={(nextPage) => {
            setPage(nextPage);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        />
      </div>
      <Link
        href="/admin/usaha/baru"
        aria-label="Tambah usaha"
        title="Tambah usaha"
        className="admin-fab fixed bottom-5 right-5 z-40 hidden size-14 items-center justify-center rounded-full border-2 border-ink bg-primary text-paper no-underline shadow-[0_14px_30px_rgba(59,42,30,0.28)] transition-[transform,background-color,box-shadow] duration-150 hover:bg-primary-hover active:translate-y-px"
      >
        <Icon name="plus" size="20" />
      </Link>
    </>
  );
}
