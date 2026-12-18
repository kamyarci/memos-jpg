import type { Metadata } from "next";

import { AdminHeader } from "@/components/admin/layout/AdminHeader";

export const metadata: Metadata = {
  title: "𖦹 ⋆｡˚ 𓇼 darkroom 𓆝 𓆟 𓆞",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="min-h-dvh bg-surface font-(family-name:--font-space-grotesk) text-ink">
      <div className="mx-auto w-full max-w-[1240px]">
        <AdminHeader />

        {children}
      </div>
    </div>
  );
}
