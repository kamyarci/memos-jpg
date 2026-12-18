"use client";

import { MessageScreen } from "@/components/ui/MessageScreen";
import type { ErrorPageProps } from "@/types/layout";

export default function ErrorPage({ retry }: ErrorPageProps) {
  return (
    <MessageScreen title="Something went wrong.">
      <button
        type="button"
        onClick={() => retry()}
        className="mt-8 w-full cursor-pointer bg-ink px-4 py-3 font-mono text-sm text-surface hover:opacity-80"
      >
        try again
      </button>
    </MessageScreen>
  );
}
