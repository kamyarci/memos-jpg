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
      className="grid min-w-0 grid-cols-5 gap-4 py-4 max-[1050px]:grid-cols-1"
    >
      <div className="@container flex min-w-0 flex-col justify-between gap-6 px-2 py-2 max-[1050px]:order-2 max-[500px]:px-0">
        <span className="font-mono text-xs">
          [{photos[0].id}—{photos.at(-1)?.id} / in sequence]
        </span>

        <div className="grid grid-cols-1 gap-8 max-[1050px]:grid-cols-2 max-[1050px]:gap-4">
          <button
            type="button"
            onClick={() => scroll(-1)}
            aria-label="Previous photograph"
            className="group flex w-full cursor-pointer flex-col text-left hover:opacity-60 max-[1050px]:max-w-56"
          >
            <div className="flex w-full items-center gap-3">
              <span className="font-sans text-[min(35cqw,6rem)] leading-[0.85] font-bold tracking-[-0.07em] max-[1050px]:text-5xl max-[400px]:text-4xl">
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

            <span className="self-end font-serif text-[min(35cqw,6rem)] leading-[0.85] italic max-[1050px]:text-5xl max-[400px]:text-4xl">
              wind
            </span>
          </button>

          <button
            type="button"
            onClick={() => scroll(1)}
            aria-label="Next photograph"
            className="group flex w-full cursor-pointer flex-col justify-self-end text-left hover:opacity-60 max-[1050px]:max-w-56"
          >
            <span className="font-serif text-[min(28cqw,4.5rem)] leading-none italic max-[1050px]:text-4xl max-[400px]:text-3xl">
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
        className="relative col-span-4 flex min-w-0 [scrollbar-width:none] gap-3 overflow-x-auto [--frame-height:clamp(20rem,30vw,26rem)] max-[1050px]:order-1 max-[1050px]:col-span-1 max-[1050px]:[--frame-height:clamp(14rem,32vw,20rem)] max-[500px]:[--frame-height:12rem] max-[400px]:[--frame-height:11rem] [&::-webkit-scrollbar]:hidden"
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
