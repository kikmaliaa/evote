import type { Metadata, Viewport } from "next";
import { Cinzel, Poppins } from "next/font/google";
import { Providers } from "@/components/providers";
import { BRAND } from "@/lib/brand";
import { publicEnv } from "@/lib/env";
import "./globals.css";

// Cinzel untuk judul (h1–h3 via font-serif), Poppins untuk body.
const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-cinzel",
  display: "swap",
});
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(publicEnv.NEXT_PUBLIC_SITE_URL),
  title: { default: `${BRAND.name} · ${BRAND.festival}`, template: `%s · ${BRAND.name}` },
  description: `${BRAND.tagline}. Dukung delegasi budaya favoritmu. Hak suara didapat dari pembelian tiket atau paket ballot.`,
  openGraph: { type: "website", siteName: BRAND.name, locale: "id_ID" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#4A1010" },
    { media: "(prefers-color-scheme: dark)", color: "#241210" },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body className={`${cinzel.variable} ${poppins.variable} font-sans`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
