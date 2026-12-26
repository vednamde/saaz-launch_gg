import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-display", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_LAUNCH_REDIRECT_URL?.startsWith("http") ? process.env.NEXT_PUBLIC_LAUNCH_REDIRECT_URL : "https://saazresearchanddevelopment.com"),
  title: "SAAZ Research & Development | Website Inauguration",
  description: "Official website inauguration for SAAZ Research & Development.",
};

export const viewport: Viewport = { themeColor: "#0E1633", colorScheme: "dark" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${cormorant.variable}`}>{children}</body>
    </html>
  );
}
