import { formatNumber } from "@/lib/format";

interface RollNavigationProps {
  roll: number;
  loaded: number;
  total: number;
  hasMore: boolean;
  isLoading: boolean;
  onAdvance: () => void;
}

export function RollNavigation({
  roll,
  loaded,
  total,
  hasMore,
  isLoading,
  onAdvance,
}: RollNavigationProps) {
  return (
    <div className="flex flex-col items-center gap-3 py-12 font-mono text-xs">
      <p aria-live="polite" className="text-muted">
        [roll {formatNumber(roll)}] / {loaded} of {total} frames
      </p>

      {hasMore && (
        <button
          type="button"
          disabled={isLoading}
          onClick={onAdvance}
          className="cursor-pointer py-2 hover:opacity-60 disabled:cursor-wait disabled:opacity-50"
        >
          {isLoading ? "loading..." : "advance to next roll ↓"}
        </button>
      )}
    </div>
  );
}
