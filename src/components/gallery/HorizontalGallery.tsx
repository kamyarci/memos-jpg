"use client";

import { useRef } from "react";

import { PhotoFrame } from "@/components/gallery/PhotoFrame";
import type { Photo } from "@/types/photo";

interface HorizontalGalleryProps {
  photos: Photo[];
  onPhotoSelect: (photo: Photo) => void;
}

export function HorizontalGallery({
  photos,
  onPhotoSelect,
}: HorizontalGalleryProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  function scroll(direction: -1 | 1) {
    const container = containerRef.current;

    if (!container) return;

    const positions = Array.from(
      container.children,
      (frame) => (frame as HTMLElement).offsetLeft,
    );

    const current = container.scrollLeft;

    const target =
      direction === 1
        ? positions.find((position) => position > current + 2)
        : positions.reverse().find((position) => position < current - 2);

    if (target === undefined) return;

    container.scrollTo({
      left: target,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  }

  if (!photos.length) return null;

  return (
    <section
      aria-label="Selected frames"
      className="grid min-w-0 grid-cols-1 gap-4 py-4 md:grid-cols-[minmax(0,1fr)_minmax(0,4fr)]"
    >
      {/* Editorial navigation */}
      <div className="@container order-2 flex min-w-0 flex-col justify-between gap-6 px-2 py-2 md:order-1">
        <span className="font-mono text-xs">
          [{photos[0].id}—{photos.at(-1)?.id} / in sequence]
        </span>

        <div className="flex flex-col gap-8">
          {/* Rewind */}
          <button
            type="button"
            onClick={() => scroll(-1)}
            aria-label="Previous photograph"
            className="group flex w-full cursor-pointer flex-col text-left hover:opacity-60"
          >
            <div className="flex w-full items-center gap-3">
              <span className="font-sans text-[clamp(3rem,36cqw,8rem)] leading-[0.85] font-bold tracking-[-0.07em]">
                RE
              </span>

              <svg
                viewBox="0 0 140 60"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="square"
                strokeLinejoin="miter"
                aria-hidden="true"
                className="min-w-0 flex-1"
              >
                <path d="M135 30 H5 M30 5 L5 30 L30 55" />
              </svg>
            </div>

            <span className="self-end font-serif text-[clamp(3rem,35cqw,8rem)] leading-[0.85] italic">
              wind.
            </span>
          </button>

          {/* Advance */}
          <button
            type="button"
            onClick={() => scroll(1)}
            aria-label="Next photograph"
            className="group flex w-full cursor-pointer flex-col text-left hover:opacity-60"
          >
            <span className="font-serif text-[clamp(2.5rem,30cqw,7rem)] leading-none italic">
              advance
            </span>

            <svg
              viewBox="0 0 240 50"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="square"
              strokeLinejoin="miter"
              aria-hidden="true"
              className="mt-2 w-full"
            >
              <path d="M2 25 H235 M212 2 L235 25 L212 48" />
            </svg>
          </button>
        </div>

        <span className="self-end font-mono text-xs text-muted">
          one frame at a time.
        </span>
      </div>

      {/* Photographs */}
      <div
        ref={containerRef}
        className="relative order-1 flex min-w-0 [scrollbar-width:none] gap-3 overflow-x-auto [--frame-height:clamp(160px,30vw,420px)] md:order-2 [&::-webkit-scrollbar]:hidden"
      >
        {photos.map((photo) => (
          <div
            key={photo.id}
            className="shrink-0"
            style={{
              width: `calc(${photo.width / photo.height} * var(--frame-height))`,
            }}
          >
            <PhotoFrame photo={photo} onPhotoSelect={onPhotoSelect} />
          </div>
        ))}
      </div>
    </section>
  );
}
