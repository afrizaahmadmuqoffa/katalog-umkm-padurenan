import { joinClasses } from "@/lib/utils";

export function RawArt({ html, className }: { html: string; className?: string }) {
  return (
    <span
      className={joinClasses("block", className)}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
