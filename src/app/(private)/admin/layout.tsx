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
    <div className="min-h-dvh bg-white font-(family-name:--font-space-grotesk) text-ink">
      <div className="mx-auto w-full max-w-[1240px]">
        <AdminHeader />

        {children}
      </div>
    </div>
  );
}
