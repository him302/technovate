import type { Metadata, Viewport } from "next";
import { Archivo_Black, Inter, Permanent_Marker, Luckiest_Guy, Bangers, Sedgwick_Ave_Display } from "next/font/google";
import "./globals.css";
import { SiteShell } from "@/components/layout/SiteShell";

const archivo = Archivo_Black({ weight: "400", subsets: ["latin"], variable: "--font-archivo", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const marker = Permanent_Marker({ weight: "400", subsets: ["latin"], variable: "--font-marker-src", display: "swap" });
const piece = Luckiest_Guy({ weight: "400", subsets: ["latin"], variable: "--font-piece-src", display: "swap" });
const sfx = Bangers({ weight: "400", subsets: ["latin"], variable: "--font-sfx-src", display: "swap" });
// wildstyle graffiti lettering for the loader title (OFL, via Google Fonts)
const wild = Sedgwick_Ave_Display({ weight: "400", subsets: ["latin"], variable: "--font-wild-src", display: "block" });

export const metadata: Metadata = {
  title: "TECHNOVATE 8.0 — IIIT Naya Raipur · 2027",
  description:
    "TECHNOVATE 8.0, the annual technical fest of IIIT Naya Raipur. Coding, hackathons, robotics, gaming, workshops and more — 2027.",
  openGraph: {
    title: "TECHNOVATE 8.0 — IIIT Naya Raipur",
    description: "The underground technical fest. 2027.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0b0b0d",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${archivo.variable} ${inter.variable} ${marker.variable} ${piece.variable} ${sfx.variable} ${wild.variable}`}
    >
      <body>
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
