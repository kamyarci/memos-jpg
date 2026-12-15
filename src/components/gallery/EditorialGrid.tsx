import type { CSSProperties } from "react";

import { HorizontalGallery } from "@/components/gallery/HorizontalGallery";
import { PhotoFrame } from "@/components/gallery/PhotoFrame";
import { EditorialText } from "@/components/typography/EditorialText";
import { editorialRows } from "@/data/editorial-layout";
import type { Photo } from "@/types/photo";

interface EditorialGridProps {
  photos: Photo[];
  onPhotoSelect: (photo: Photo) => void;
}

export function EditorialGrid({ photos, onPhotoSelect }: EditorialGridProps) {
  const photosById = new Map(photos.map((photo) => [photo.id, photo]));

  return (
    <section className="space-y-4" aria-label="Photo gallery">
      {editorialRows.map((row, index) => {
        if (row[0] === "horizontal") {
          const horizontalPhotos = row
            .slice(1)
            .map((id) => photosById.get(id))
            .filter((photo): photo is Photo => photo !== undefined);

          return (
            <HorizontalGallery
              key={index}
              photos={horizontalPhotos}
              onPhotoSelect={onPhotoSelect}
            />
          );
        }
        const items = row
          .map((item) => {
            if (item === "intro" || item === "note") {
              return item;
            }

            return photosById.get(item);
          })
          .filter((item) => item !== undefined);

        const columns = items
          .map((item) => {
            const ratio =
              typeof item === "string" ? 0.95 : item.width / item.height;

            return `minmax(0, ${ratio}fr)`;
          })
          .join(" ");

        return (
          <div
            key={index}
            className="grid grid-cols-1 gap-3 md:grid-cols-[var(--columns)]"
            style={
              {
                "--columns": columns,
              } as CSSProperties
            }
          >
            {items.map((item) =>
              typeof item === "string" ? (
                <EditorialText key={item} variant={item} />
              ) : (
                <PhotoFrame
                  key={item.id}
                  photo={item}
                  onPhotoSelect={onPhotoSelect}
                />
              ),
            )}
          </div>
        );
      })}
    </section>
  );
}
