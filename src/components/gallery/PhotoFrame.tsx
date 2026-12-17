import Image from "next/image";

import type { Photo } from "@/types/photo";

interface PhotoFrameProps {
  photo: Photo;
  className?: string;
  onPhotoSelect: (photo: Photo) => void;
}

export function PhotoFrame({
  photo,
  className = "",
  onPhotoSelect,
}: PhotoFrameProps) {
  return (
    <figure className={`min-w-0 ${className}`}>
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
          sizes="(max-width: 1050px) 100vw, 50vw"
          className="block h-auto w-full"
        />
      </button>

      <figcaption className="mt-2 flex justify-between font-mono text-xs">
        <span>[{photo.id}]</span>
        {photo.year && <span>{photo.year}</span>}
      </figcaption>
    </figure>
  );
}
