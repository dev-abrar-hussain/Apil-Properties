import { Inter } from "next/font/google";
import type { Metadata } from "next";
import "../(english)/globals.css";

export const metadata: Metadata = {
  title: "Property Alert | Apil Properties",
  description:
    "View your latest property alerts from Apil Properties — price drops and new listings in Dubai.",
  robots: "noindex, nofollow",
};

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  preload: true,
  fallback: ["system-ui", "arial"],
});

export default function AlertLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.variable} antialiased`}>{children}</body>
    </html>
  );
}
