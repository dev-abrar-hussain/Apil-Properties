import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Apil Properties AI - Your AI Assistant for Dubai",
  description: "Ask anything about Dubai real estate, culture, health, and more with Dubai AI.",
  keywords: "Dubai, AI assistant, real estate, culture, health, tourism",
  alternates: {
    canonical: "https://chat.apilproperties.com",
  },
  icons: {
    icon: "/apilgpt/assets/images/gpt-icon.png",
    shortcut: "/favicon.ico",
    apple: "/apilgpt/assets/images/gpt-icon.png",
  },
};


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        {/* <link
          href="https://fonts.googleapis.com/css2?family=Geist+Mono&display=swap"
          rel="stylesheet"
        /> */}

      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
