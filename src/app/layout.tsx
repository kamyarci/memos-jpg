import type { Metadata } from "next";

import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { spaceGrotesk, instrumentSerif, spaceMono } from "@/lib/fonts";

import "./globals.css";

export const metadata: Metadata = {
  title: "memos.jpg",
  description: "Collected along the way.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body
        id="top"
        className={`${spaceGrotesk.variable} ${instrumentSerif.variable} ${spaceMono.variable} antialiased`}
      >
        <Header />

        <main>{children}</main>

        <Footer />
      </body>
    </html>
  );
}
