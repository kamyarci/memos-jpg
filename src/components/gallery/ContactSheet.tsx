import Image from "next/image";

import type { Photo } from "@/types/photo";

interface ContactSheetProps {
  photos: Photo[];
  onPhotoSelect: (photo: Photo) => void;
  variant?: "gallery" | "index";
}

export function ContactSheet({
  photos,
  onPhotoSelect,
  variant = "gallery",
}: ContactSheetProps) {
  return (
    <section aria-label="Contact sheet">
      {variant === "gallery" && (
        <div className="mb-4 flex justify-between font-mono text-xs text-muted">
          <span>contact sheet / 001</span>
          <span>35mm archive</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-x-3 gap-y-5 sm:flex sm:flex-wrap sm:[--frame-height:--spacing(32)] sm:after:flex-[999_0_0px] lg:[--frame-height:--spacing(28)] xl:[--frame-height:--spacing(36)] 2xl:[--frame-height:--spacing(44)]">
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
                  sizes="(max-width: 640px) 100vw, 25vw"
                  className="block h-auto w-full"
                />
              </button>

              <figcaption className="mt-2 flex justify-between font-mono text-xs">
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
