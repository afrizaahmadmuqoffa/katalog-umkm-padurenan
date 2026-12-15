import type { Metadata } from "next";
import { SiteHeader } from "@/components/public/site-header";
import { SiteFooter } from "@/components/public/site-footer";
import { NotFoundContent } from "@/components/public/not-found-content";

export const metadata: Metadata = {
  title: "Halaman tidak ditemukan — Katalog UMKM Padurenan",
};

export default function NotFound() {
  return (
    <>
      <SiteHeader mode="notfound" />
      <NotFoundContent />
      <SiteFooter />
    </>
  );
}
