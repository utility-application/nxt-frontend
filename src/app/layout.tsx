import type { Metadata, Viewport } from "next";
import { Figtree } from "next/font/google";
import "./globals.css";

const figtree = Figtree({
  subsets: ["latin"],
  variable: "--font-figtree",
});

export const metadata: Metadata = {
  title: { default: "Gbam", template: "%s | Gbam" },
  description: "Pay for airtime, data, electricity and cable TV from one wallet.",
};

export const viewport: Viewport = {
  themeColor: "#800020",
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={figtree.variable}>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}