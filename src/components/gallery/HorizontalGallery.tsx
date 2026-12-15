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
      className="grid min-w-0 grid-cols-1 gap-4 py-4 lg:grid-cols-5"
    >
      <div className="order-2 flex min-w-0 flex-col justify-between gap-6 px-2 py-2 lg:order-1">
        <span className="font-mono text-xs">
          [{photos[0].id}—{photos.at(-1)?.id} / in sequence]
        </span>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-1 lg:gap-8">
          <button
            type="button"
            onClick={() => scroll(-1)}
            aria-label="Previous photograph"
            className="group flex w-full max-w-56 cursor-pointer flex-col text-left hover:opacity-60 lg:max-w-none"
          >
            <div className="flex w-full items-center gap-3">
              <span className="font-sans text-5xl leading-[0.85] font-bold tracking-[-0.07em] lg:text-6xl xl:text-7xl 2xl:text-8xl">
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

            <span className="self-end font-serif text-5xl leading-[0.85] italic lg:text-6xl xl:text-7xl 2xl:text-8xl">
              wind.
            </span>
          </button>

          <button
            type="button"
            onClick={() => scroll(1)}
            aria-label="Next photograph"
            className="group flex w-full max-w-56 cursor-pointer flex-col justify-self-end text-left hover:opacity-60 lg:max-w-none"
          >
            <span className="font-serif text-4xl leading-none italic lg:text-5xl xl:text-6xl 2xl:text-7xl">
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

      <div
        ref={containerRef}
        className="relative order-1 flex min-w-0 [scrollbar-width:none] gap-3 overflow-x-auto [--frame-height:--spacing(48)] sm:[--frame-height:--spacing(64)] lg:order-2 lg:col-span-4 lg:[--frame-height:--spacing(80)] xl:[--frame-height:--spacing(96)] 2xl:[--frame-height:--spacing(104)] [&::-webkit-scrollbar]:hidden"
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
