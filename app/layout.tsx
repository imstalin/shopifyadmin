import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-geist-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "AI Admin Copilot — Your AI Operations Manager for Shopify",
    template: "%s | AI Admin Copilot",
  },
  description:
    "Spend just 10 minutes a day improving your Shopify store. AI identifies high-impact tasks, fixes SEO, optimizes your catalog, and helps your business grow.",
  keywords: [
    "Shopify",
    "AI",
    "store health",
    "SEO",
    "inventory",
    "ecommerce automation",
    "Shopify admin",
  ],
  openGraph: {
    title: "AI Admin Copilot — Your AI Operations Manager for Shopify",
    description:
      "Spend just 10 minutes a day while AI keeps your Shopify store healthy, optimized, and growing.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={inter.variable}>
      <body className="min-h-screen font-sans">{children}</body>
    </html>
  );
}
