"use client";

import { Icon } from "@/components/ui/icon";
import { joinClasses, paginationRange } from "@/lib/utils";

const NAV_BTN =
  "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-[3px] border-[1.5px] px-3 text-xs font-extrabold transition-[background-color,border-color,color] duration-150";

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  className,
}: {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
}) {
  if (totalPages <= 1) return null;

  const range = paginationRange(currentPage, totalPages);

  return (
    <nav
      className={joinClasses(
        "pagination mt-6 flex flex-wrap items-center justify-between gap-3 border-t-[1.5px] border-dashed border-border pt-5",
        className
      )}
      aria-label="Navigasi halaman"
    >
      <p className="m-0 text-xs font-extrabold text-ink-soft tabular-nums">
        Halaman <span className="text-ink">{currentPage}</span> dari{" "}
        <span className="text-ink">{totalPages}</span>
      </p>
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          className={joinClasses(
            NAV_BTN,
            currentPage <= 1
              ? "cursor-not-allowed border-border bg-cream text-ink-soft opacity-55"
              : "border-border bg-paper text-ink hover:border-ink-soft hover:bg-surface"
          )}
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          aria-label="Halaman sebelumnya"
        >
          <Icon name="chevron-left" size="16" />
          <span className="hidden sm:inline">Sebelumnya</span>
        </button>

        {range.map((item, index) =>
          item === "ellipsis" ? (
            <span
              key={`ellipsis-${index}`}
              className="inline-flex min-h-11 min-w-8 items-center justify-center text-xs font-black text-ink-soft select-none"
              aria-hidden="true"
            >
              &hellip;
            </span>
          ) : (
            <button
              key={item}
              type="button"
              className={joinClasses(
                "inline-flex min-h-11 min-w-11 items-center justify-center rounded-[3px] border-[1.5px] px-2.5 text-xs font-black tabular-nums transition-[background-color,border-color,color] duration-150",
                item === currentPage
                  ? "border-ink bg-ink text-paper"
                  : "border-border bg-paper text-ink-soft hover:border-ink-soft hover:bg-surface hover:text-ink"
              )}
              onClick={() => onPageChange(item)}
              aria-label={`Halaman ${item}`}
              aria-current={item === currentPage ? "page" : undefined}
            >
              {item}
            </button>
          )
        )}

        <button
          type="button"
          className={joinClasses(
            NAV_BTN,
            currentPage >= totalPages
              ? "cursor-not-allowed border-border bg-cream text-ink-soft opacity-55"
              : "border-border bg-paper text-ink hover:border-ink-soft hover:bg-surface"
          )}
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          aria-label="Halaman berikutnya"
        >
          <span className="hidden sm:inline">Berikutnya</span>
          <Icon name="chevron-right" size="16" />
        </button>
      </div>
    </nav>
  );
}
