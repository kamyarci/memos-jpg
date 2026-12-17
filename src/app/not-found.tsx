import Link from "next/link";

import { MessageScreen } from "@/components/ui/MessageScreen";

export default function NotFound() {
  return (
    <MessageScreen title="Page not found.">
      <Link
        href="/"
        className="mt-8 block w-fit font-mono text-xs text-muted hover:text-ink"
      >
        back to gallery
      </Link>
    </MessageScreen>
  );
}
