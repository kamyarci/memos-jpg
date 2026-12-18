import type { Metadata } from "next";

import { spaceGrotesk, instrumentSerif, spaceMono } from "@/lib/fonts";

import "./globals.css";

export const metadata: Metadata = {
  title: "things I want to remember.",
  description: "Collected along the way.",
};

const themeScript = `try{if(localStorage.getItem("theme")==="dark")document.documentElement.dataset.theme="dark"}catch{}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body
        id="top"
        className={`${spaceGrotesk.variable} ${instrumentSerif.variable} ${spaceMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
