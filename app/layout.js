import { Cormorant_Garamond, Lobster, Outfit } from "next/font/google";
import "@fontsource/noto-serif-devanagari/400.css";
import "./globals.css";

const lobster = Lobster({ subsets: ["latin"], weight: "400", variable: "--font-lobster" });
const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["500", "600"], style: ["normal", "italic"], variable: "--font-cormorant" });
const outfit = Outfit({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-outfit" });

export const metadata = { title: "Rakesh & Hansa | Wedding Invitation" };
export const viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${lobster.variable} ${outfit.variable} ${cormorant.variable}`}>
      <body>{children}</body>
    </html>
  );
}
