import Link from "next/link";
import type { Business } from "@/types";
import { BusinessPhoto } from "./business-photo";
import { CategoryChips } from "./category-chips";
import { Icon } from "@/components/ui/icon";

export function BusinessCard({ business }: { business: Business }) {
  const href = `/usaha/${encodeURIComponent(business.slug)}`;
  return (
    <article className="lapak-card group relative flex min-w-0 flex-col overflow-hidden rounded-[5px] border-[1.5px] border-ink bg-surface transition-[transform,box-shadow,border-color] duration-[180ms] hover:-translate-y-1 hover:border-primary hover:shadow-card focus-within:outline-[3px] focus-within:outline-offset-[3px] focus-within:outline-[rgba(224,169,59,0.55)]">
      <Link
        className="card-media relative block aspect-[4/3] overflow-hidden border-b-[1.5px] border-ink bg-paper no-underline"
        href={href}
        tabIndex={-1}
        aria-hidden="true"
      >
        <BusinessPhoto
          photoUrl={business.photo_url}
          name={business.name}
          className="h-full w-full object-cover"
        />
      </Link>
      <div className="card-body flex flex-1 flex-col px-[18px] pb-4 pt-[17px]">
        <div className="card-tags mb-2.5 flex flex-wrap gap-1.5">
          <CategoryChips categories={business.categories} />
        </div>
        <h3 className="card-title m-0 mb-2 text-xl font-black leading-[1.25] tracking-[-0.01em]">
          <Link
            href={href}
            className="inline-flex min-h-11 items-center text-ink no-underline hover:text-primary hover:underline hover:decoration-2"
          >
            {business.name}
          </Link>
        </h3>
        {business.address && (
          <p className="card-address mb-2 flex items-start gap-[7px] text-[13.5px] font-bold leading-[1.45] text-ink-soft">
            <Icon name="map-pin" size="16" className="mt-0.5 text-secondary-dark" />
            <span>{business.address}</span>
          </p>
        )}
        {business.description && (
          <p className="card-desc m-0 line-clamp-2 text-[13.5px] leading-[1.55] text-ink-soft">
            {business.description}
          </p>
        )}
        <div className="card-foot mt-auto flex items-center justify-end gap-3 pt-3.5">
          <Link
            href={href}
            className="text-link inline-flex min-h-11 items-center gap-1.5 text-[13.5px] font-black text-primary no-underline hover:text-primary-hover hover:underline"
          >
            Lihat detail <Icon name="arrow-right" size="16" />
          </Link>
        </div>
      </div>
    </article>
  );
}
