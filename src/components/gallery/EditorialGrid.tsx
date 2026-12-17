import type { CSSProperties } from "react";

import { HorizontalGallery } from "@/components/gallery/HorizontalGallery";
import { PhotoFrame } from "@/components/gallery/PhotoFrame";
import { EditorialText } from "@/components/typography/EditorialText";
import { getEditorialRows } from "@/data/editorial-layout";
import type { Photo } from "@/types/photo";

interface EditorialGridProps {
  photos: Photo[];
  onPhotoSelect: (photo: Photo) => void;
}

type EditorialItem = Photo | "intro" | "note" | null;

const emptyRatio = 1.5;

function getColumns(items: EditorialItem[]) {
  if (items.length === 1) return "minmax(0, 1fr)";

  return items
    .map((item) => {
      const ratio =
        item === null
          ? emptyRatio
          : typeof item === "string"
            ? 0.95
            : item.width / item.height;

      return `minmax(0, ${ratio}fr)`;
    })
    .join(" ");
}

export function EditorialGrid({ photos, onPhotoSelect }: EditorialGridProps) {
  const photosById = new Map(photos.map((photo) => [photo.id, photo]));

  return (
    <section className="space-y-4" aria-label="Photo gallery">
      {getEditorialRows(photos.length).map((row, index) => {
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

        const places = row.map((item): EditorialItem =>
          item === "intro" || item === "note"
            ? item
            : (photosById.get(item) ?? null),
        );

        const hasPhoto = places.some(
          (item) => item && typeof item === "object",
        );
        const items = hasPhoto
          ? places
          : places.filter((item) => item !== null);

        if (items.length === 0) return null;

        const pairs: EditorialItem[][] = [];

        for (let start = 0; start < items.length; start += 2) {
          const pair = items.slice(start, start + 2);

          if (pair.some((item) => item !== null)) pairs.push(pair);
        }

        return (
          <div
            key={index}
            className="grid grid-cols-(--columns) gap-3 max-[1050px]:grid-cols-1"
            style={
              {
                "--columns": getColumns(items),
              } as CSSProperties
            }
          >
            {pairs.map((pair, pairIndex) => (
              <div
                key={pairIndex}
                className="contents max-[1050px]:grid max-[1050px]:grid-cols-(--pair-columns) max-[1050px]:gap-3 max-[500px]:grid-cols-1"
                style={
                  {
                    "--pair-columns": getColumns(pair),
                  } as CSSProperties
                }
              >
                {pair.map((item, itemIndex) =>
                  item === null ? (
                    <div key={itemIndex} className="max-[500px]:hidden" />
                  ) : typeof item === "string" ? (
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
