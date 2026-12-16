import type { Metadata } from "next";

import { AdminHeader } from "@/components/admin/layout/AdminHeader";

export const metadata: Metadata = {
  title: "Admin | memos.jpg",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <AdminHeader />

      {children}
    </>
  );
}
