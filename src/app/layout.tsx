import type { Metadata } from "next";

import { spaceGrotesk, instrumentSerif, spaceMono } from "@/lib/fonts";

import "./globals.css";

export const metadata: Metadata = {
  title: "Things I want to remember.",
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
        {children}
      </body>
    </html>
  );
}
