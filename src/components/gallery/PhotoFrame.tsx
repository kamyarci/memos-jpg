import Image from "next/image";
import type { Photo } from "@/types/photo";

interface PhotoFrameProps {
  photo: Photo;
  className?: string;
}

export function PhotoFrame({ photo, className = "" }: PhotoFrameProps) {
  return (
    <figure className={`min-w-0 ${className}`}>
      <Image
        src={photo.src}
        alt={photo.alt}
        width={photo.width}
        height={photo.height}
        sizes="(max-width: 768px) 100vw, 50vw"
        className="block h-auto w-full"
      />

      <figcaption className="mt-2 flex justify-between font-mono text-xs">
        <span>[{photo.id}]</span>
        <span>{photo.year}</span>
      </figcaption>
    </figure>
  );
}
