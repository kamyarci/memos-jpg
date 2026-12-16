import Image from "next/image";

import { formatBytes } from "@/lib/format";
import type { ArchivePhoto } from "@/types/photo";

interface PhotoGridProps {
  photos: (ArchivePhoto & { previewUrl: string })[];
}

export function PhotoGrid({ photos }: PhotoGridProps) {
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-6 md:grid-cols-3 xl:grid-cols-5">
      {photos.map((photo) => (
        <li key={photo.id} className="min-w-0">
          <Image
            src={photo.previewUrl}
            alt={photo.alt || "Photograph without alternative text"}
            width={photo.width}
            height={photo.height}
            unoptimized
            className="aspect-square w-full bg-ink/5 object-contain"
          />

          <p className="mt-2 flex justify-between gap-2 font-mono text-xs">
            <span>[{photo.isPublished ? "published" : "draft"}]</span>
            <span className="text-muted">{formatBytes(photo.sizeBytes)}</span>
          </p>
        </li>
      ))}
    </ul>
  );
}
