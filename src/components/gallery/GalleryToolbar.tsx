import { GalleryHorizontal, Grid3X3, LayoutGrid } from "lucide-react";

import { formatNumber } from "@/lib/format";
import type { GalleryToolbarProps } from "@/types/gallery";

export function GalleryToolbar({
  photoCount,
  view,
  onViewChange,
}: GalleryToolbarProps) {
  return (
    <div className="flex items-end justify-between gap-4 py-5">
      <div className="space-y-1 font-mono text-xs">
        <p>{formatNumber(photoCount)} photographs / 01 archive</p>

        <p className="text-muted">printed memories.</p>
      </div>

      <div
        role="group"
        aria-label="Gallery view"
        className="flex shrink-0 items-center gap-4"
      >
        <button
          type="button"
          aria-label="Editorial gallery"
          aria-pressed={view === "editorial"}
          onClick={() => onViewChange("editorial")}
          className={`-m-2 cursor-pointer p-2 hover:text-ink ${
            view === "editorial" ? "text-ink" : "text-muted"
          }`}
        >
          <LayoutGrid size={20} strokeWidth={1.5} />
        </button>

        <button
          type="button"
          aria-label="Contact sheet"
          aria-pressed={view === "contact-sheet"}
          onClick={() => onViewChange("contact-sheet")}
          className={`-m-2 cursor-pointer p-2 hover:text-ink ${
            view === "contact-sheet" ? "text-ink" : "text-muted"
          }`}
        >
          <Grid3X3 size={20} strokeWidth={1.5} />
        </button>

        <button
          type="button"
          aria-label="Photo strip"
          aria-pressed={view === "strip"}
          onClick={() => onViewChange("strip")}
          className={`-m-2 cursor-pointer p-2 hover:text-ink ${
            view === "strip" ? "text-ink" : "text-muted"
          }`}
        >
          <GalleryHorizontal size={20} strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
}
