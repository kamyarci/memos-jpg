import type { ReactNode } from "react";

interface MessageScreenProps {
  title: string;
  children: ReactNode;
}

export function MessageScreen({ title, children }: MessageScreenProps) {
  return (
    <main className="flex min-h-[65dvh] items-center justify-center px-6">
      <div className="w-full max-w-[360px]">
        <h1 className="font-sans text-4xl font-bold tracking-[-0.06em]">
          {title}
        </h1>

        {children}
      </div>
    </main>
  );
}
