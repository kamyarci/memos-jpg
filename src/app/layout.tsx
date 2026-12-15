import { Header } from "@/components/layout/Header";

import type { Metadata } from "next";
import { spaceGrotesk, instrumentSerif, spaceMono } from "@/lib/fonts";

import "./globals.css";

export const metadata: Metadata = {
  title: "memos.jpg",
  description: "An independent photo archive.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${spaceGrotesk.variable} ${instrumentSerif.variable} ${spaceMono.variable} antialiased`}
      >
        <Header />
        {children}
      </body>
    </html>
  );
}
