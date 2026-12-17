"use client";

import { MessageScreen } from "@/components/ui/MessageScreen";

interface ErrorPageProps {
  retry: () => void;
}

export default function ErrorPage({ retry }: ErrorPageProps) {
  return (
    <MessageScreen title="Something went wrong.">
      <button
        type="button"
        onClick={() => retry()}
        className="mt-8 w-full cursor-pointer bg-ink px-4 py-3 font-mono text-sm text-white hover:opacity-80"
      >
        try again
      </button>
    </MessageScreen>
  );
}
