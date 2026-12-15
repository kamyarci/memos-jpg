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

type EditorialItem = Photo | "intro" | "note";

function getColumns(items: EditorialItem[]) {
  if (items.length === 1) return "minmax(0, 1fr)";

  return items
    .map((item) => {
      const ratio = typeof item === "string" ? 0.95 : item.width / item.height;

      return `minmax(0, ${ratio}fr)`;
    })
    .join(" ");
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

        const pairs: EditorialItem[][] = [];

        for (let start = 0; start < items.length; start += 2) {
          pairs.push(items.slice(start, start + 2));
        }

        return (
          <div
            key={index}
            className="grid grid-cols-1 gap-3 lg:grid-cols-(--columns)"
            style={
              {
                "--columns": getColumns(items),
              } as CSSProperties
            }
          >
            {pairs.map((pair, pairIndex) => (
              <div
                key={pairIndex}
                className="grid grid-cols-1 gap-3 sm:grid-cols-(--pair-columns) lg:contents"
                style={
                  {
                    "--pair-columns": getColumns(pair),
                  } as CSSProperties
                }
              >
                {pair.map((item) =>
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
            ))}
          </div>
        );
      })}
    </section>
  );
}
