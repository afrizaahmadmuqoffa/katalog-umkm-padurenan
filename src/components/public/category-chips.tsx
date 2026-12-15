import type { Category } from "@/types";
import { categoryLabel, joinClasses } from "@/lib/utils";

export function CategoryChips({
  categories,
  compact = false,
}: {
  categories: Category[];
  compact?: boolean;
}) {
  return (
    <>
      {categories.map((category) => (
        <span
          key={category}
          className={joinClasses(
            "cat-chip inline-flex items-center rounded-[2px] border-[1.5px] border-ink font-black uppercase tracking-[0.08em] text-ink",
            compact ? "min-h-[21px] px-1.5 text-[9px]" : "min-h-6 px-2 text-[10.5px]",
            category === "bordir" ? "cat-chip--bordir bg-[#F4E4D6]" : "cat-chip--konveksi bg-[#E6EDDF]"
          )}
        >
          {categoryLabel(category)}
        </span>
      ))}
    </>
  );
}
