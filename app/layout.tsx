import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Cirqle — Find home services your network already trusts",
  description: "Search vendors ranked by who your contacts have actually hired — no fake reviews, just real people you know",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans bg-white text-[#1a1a18] antialiased">
        {children}
      </body>
    </html>
  );
}
