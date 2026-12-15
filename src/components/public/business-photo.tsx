import Image from "next/image";
import { placeholder } from "@/components/art/pixel-art";

export function BusinessPhoto({
  photoUrl,
  name,
  className,
  sizes,
}: {
  photoUrl: string;
  name: string;
  className?: string;
  sizes?: string;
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
      className={className}
      role="img"
      aria-label={`Ilustrasi placeholder untuk ${name}`}
      dangerouslySetInnerHTML={{ __html: placeholder() }}
    />
  );
}
