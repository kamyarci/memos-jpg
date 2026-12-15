import Image from "next/image";
import type { CSSProperties } from "react";

import type { Photo } from "@/types/photo";

interface ContactSheetProps {
  photos: Photo[];
  onPhotoSelect: (photo: Photo) => void;
}

export function ContactSheet({ photos, onPhotoSelect }: ContactSheetProps) {
  return (
    <section aria-label="Contact sheet">
      <div className="mb-4 flex justify-between font-mono text-xs text-muted">
        <span>contact sheet / 001</span>
        <span>35mm archive</span>
      </div>

      <div
        className="flex flex-wrap gap-x-3 gap-y-5 after:flex-[999_0_0px]"
        style={
          {
            "--frame-height": "clamp(80px, 11vw, 180px)",
          } as CSSProperties
        }
      >
        {photos.map((photo) => {
          const ratio = photo.width / photo.height;

          return (
            <figure
              key={photo.id}
              className="min-w-0"
              style={{
                flex: `${ratio} 0 calc(${ratio} * var(--frame-height))`,
              }}
            >
              <button
                type="button"
                onClick={() => onPhotoSelect(photo)}
                aria-label={`View photograph ${photo.id}`}
                className="block w-full cursor-zoom-in"
              >
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  width={photo.width}
                  height={photo.height}
                  sizes="(max-width: 640px) 50vw, 25vw"
                  className="block h-auto w-full"
                />
              </button>

              <figcaption className="mt-2 flex justify-between font-mono text-[11px]">
                <span>[{photo.id}]</span>
                {photo.year && <span>{photo.year}</span>}
              </figcaption>
            </figure>
          );
        })}
      </div>
    </section>
  );
}
