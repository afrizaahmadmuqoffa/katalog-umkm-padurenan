import Image from "next/image";
import { Icon } from "@/components/ui/icon";

export function BusinessPhoto({
  photoUrl,
  name,
  className,
  sizes,
  compact = false,
}: {
  photoUrl: string;
  name: string;
  className?: string;
  sizes?: string;
  compact?: boolean;
}) {
  if (photoUrl.startsWith("https://")) {
    return (
      <Image
        src={photoUrl}
        alt={`Foto usaha ${name}`}
        fill
        sizes={sizes || "(max-width: 760px) 100vw, (max-width: 1080px) 50vw, 33vw"}
        className={className}
      />
    );
  }

  return (
    <div
      className={`flex h-full w-full flex-col items-center justify-center gap-2 bg-surface px-3 text-center ${className ?? ""}`}
      role="img"
      aria-label={`Belum ada foto untuk ${name}`}
    >
      <span
        className={`grid shrink-0 place-items-center border-[1.5px] border-dashed border-border bg-paper text-primary ${
          compact ? "size-8 rounded-[2px]" : "size-12 rounded-[4px]"
        }`}
        aria-hidden="true"
      >
        <Icon name="store" size={compact ? "16" : "24"} />
      </span>
      {!compact && (
        <span className="text-[10.5px] font-extrabold uppercase tracking-[0.1em] text-ink-soft">
          Belum ada foto
        </span>
      )}
    </div>
  );
}
