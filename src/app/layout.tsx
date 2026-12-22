import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Fraunces, Nunito } from "next/font/google";
import { AppProviders } from "@/components/providers/app-providers";
import "./globals.css";

const nunito = Nunito({
  subsets: ["latin"],
  variable: "--font-nunito",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

export const metadata: Metadata = {
  title: "KABORNAN | Katalog Bordir dan Konveksi Desa Padurenan",
  description:
    "KABORNAN, katalog bordir dan konveksi warga Desa Padurenan. Cari lapak, lihat detail, lalu hubungi langsung melalui WhatsApp atau Google Maps.",
  icons: {
    icon: "/icon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#FFF6E8",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="id"
      className={`${nunito.variable} ${fraunces.variable}`}
    >
      <body className="font-body antialiased">
        <a
          className="skip-link fixed left-2.5 top-2.5 z-[200] -translate-y-[150%] rounded-[5px] bg-ink px-4 py-3 font-extrabold text-paper focus:translate-y-0"
          href="#main-content"
        >
          Lewati ke konten
        </a>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
