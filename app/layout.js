import localFont from "next/font/local";
import "@fontsource/noto-serif-devanagari/400.css";
import "./globals.css";

const lobster = localFont({
  src: "./fonts/lobster-400.woff2",
  weight: "400",
  style: "normal",
  variable: "--font-lobster",
});

const cormorant = localFont({
  src: [
    { path: "./fonts/cormorant-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/cormorant-600.woff2", weight: "600", style: "normal" },
    { path: "./fonts/cormorant-500-italic.woff2", weight: "500", style: "italic" },
    { path: "./fonts/cormorant-600-italic.woff2", weight: "600", style: "italic" },
  ],
  variable: "--font-cormorant",
});

const outfit = localFont({
  src: [
    { path: "./fonts/outfit-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/outfit-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/outfit-600.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-outfit",
});

export const metadata = { title: "Rakesh & Hansa | Wedding Invitation" };
export const viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${lobster.variable} ${outfit.variable} ${cormorant.variable}`}>
      <body>{children}</body>
    </html>
  );
}
