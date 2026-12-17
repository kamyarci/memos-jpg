import { formatNumber } from "@/lib/format";

interface PhotoPaginationProps {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  onDragToPage: (page: number) => void;
}

const buttonClass =
  "-mx-2 -my-3 cursor-pointer px-2 py-3 text-muted hover:text-ink disabled:pointer-events-none disabled:opacity-30";

export function PhotoPagination({
  page,
  pageCount,
  onPageChange,
  onDragToPage,
}: PhotoPaginationProps) {
  if (pageCount <= 1) return null;

  return (
    <nav
      aria-label="Photograph pages"
      className="mt-12 flex items-center justify-center gap-8 font-mono text-xs max-[500px]:mt-8 max-[500px]:justify-between"
    >
      <button
        type="button"
        onClick={() => onPageChange(page - 1)}
        onDragEnter={() => onDragToPage(page - 1)}
        disabled={page === 0}
        className={buttonClass}
      >
        <span className="pointer-events-none">previous</span>
      </button>

      <p aria-live="polite">
        [{formatNumber(page + 1)} / {formatNumber(pageCount)}]
      </p>

      <button
        type="button"
        onClick={() => onPageChange(page + 1)}
        onDragEnter={() => onDragToPage(page + 1)}
        disabled={page === pageCount - 1}
        className={buttonClass}
      >
        <span className="pointer-events-none">next</span>
      </button>
    </nav>
  );
}
