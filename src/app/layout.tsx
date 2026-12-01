import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { publicEnv } from "@/lib/env";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(publicEnv.NEXT_PUBLIC_SITE_URL),
  title: { default: "E-Vote — Nusantara Youth Awards", template: "%s · E-Vote" },
  description: "Dukung finalis favoritmu. Dapatkan hak suara dari pembelian tiket atau paket ballot.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body className={`${jakarta.variable} font-sans`}>{children}</body>
    </html>
  );
}
