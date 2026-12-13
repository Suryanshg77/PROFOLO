import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "PROFOLO — Business Profitability & Pricing Intelligence Platform",
  description: "Understand Revenue. Diagnose Profit. Optimise Pricing.",
  applicationName: "PROFOLO",
  authors: [{ name: "Suryansh" }],
  openGraph: {
    title: "PROFOLO — Business Profitability & Pricing Intelligence",
    description: "Understand Revenue. Diagnose Profit. Optimise Pricing.",
    siteName: "PROFOLO",
    type: "website"
  },
  twitter: {
    card: "summary",
    title: "PROFOLO — Business Profitability & Pricing Intelligence",
    description: "Understand Revenue. Diagnose Profit. Optimise Pricing."
  }
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} min-h-screen bg-ivory text-darktext antialiased`}>
        {children}
      </body>
    </html>
  );
}