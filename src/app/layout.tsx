import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Nunito, Press_Start_2P, VT323 } from "next/font/google";
import { AppProviders } from "@/components/providers/app-providers";
import "./globals.css";

const nunito = Nunito({
  subsets: ["latin"],
  variable: "--font-nunito",
  display: "swap",
});

const pressStart = Press_Start_2P({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-press-start",
  display: "swap",
});

const vt323 = VT323({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-vt323",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Katalog UMKM Bordir dan Konveksi Desa Padurenan",
  description:
    "Katalog UMKM bordir dan konveksi warga Desa Padurenan. Cari lapak, lihat detail, lalu hubungi langsung melalui WhatsApp atau Google Maps.",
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
      className={`${nunito.variable} ${pressStart.variable} ${vt323.variable}`}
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
