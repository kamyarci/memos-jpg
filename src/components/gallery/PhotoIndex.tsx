"use client";

import Image from "next/image";
import { useState } from "react";

import { ContactSheet } from "@/components/gallery/ContactSheet";
import { Lightbox } from "@/components/gallery/Lightbox";
import type { Photo } from "@/types/photo";

interface PhotoIndexProps {
  photos: Photo[];
}

interface Album {
  id: string;
  name: string;
  photos: Photo[];
}

function createAlbums(photos: Photo[]): Album[] {
  const albums = new Map<string, Album>();

  for (const photo of photos) {
    const tags = [...new Set(photo.tags ?? [])];

    const groups = tags.length
      ? tags.map((tag) => ({
          id: `tag:${tag}`,
          name: tag,
        }))
      : [{ id: "untagged", name: "uncategorized" }];

    for (const group of groups) {
      const existing = albums.get(group.id);

      if (existing) {
        existing.photos.push(photo);
      } else {
        albums.set(group.id, {
          ...group,
          photos: [photo],
        });
      }
    }
  }

  return [...albums.values()].sort((a, b) => {
    if (a.id === "untagged") return 1;
    if (b.id === "untagged") return -1;

    return a.name.localeCompare(b.name);
  });
}

export function PhotoIndex({ photos }: PhotoIndexProps) {
  const [activeAlbumId, setActiveAlbumId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const albums = createAlbums(photos);

  const activeAlbum = albums.find((album) => album.id === activeAlbumId);

  const albumPhotos = activeAlbum?.photos ?? [];

  const selectedIndex = albumPhotos.findIndex(
    (photo) => photo.id === selectedId,
  );

  const selectedPhoto = albumPhotos[selectedIndex];

  function closeAlbum() {
    setActiveAlbumId(null);
    setSelectedId(null);
  }

  function navigatePhoto(direction: number) {
    if (!albumPhotos.length || selectedIndex === -1) return;

    const next =
      (selectedIndex + direction + albumPhotos.length) % albumPhotos.length;

    setSelectedId(albumPhotos[next].id);
  }

  if (activeAlbum) {
    return (
      <>
        <div className="flex items-center justify-between gap-4 py-5 font-mono text-xs">
          <button
            type="button"
            onClick={closeAlbum}
            className="cursor-pointer text-muted hover:text-ink"
          >
            ‹ all albums
          </button>

          <span>
            [{activeAlbum.name}] / {albumPhotos.length} photographs
          </span>
        </div>

        <ContactSheet
          photos={albumPhotos}
          onPhotoSelect={(photo) => setSelectedId(photo.id)}
          variant="index"
        />

        {selectedPhoto && (
          <Lightbox
            photo={selectedPhoto}
            index={selectedIndex}
            total={albumPhotos.length}
            onClose={() => setSelectedId(null)}
            onPrevious={() => navigatePhoto(-1)}
            onNext={() => navigatePhoto(1)}
          />
        )}
      </>
    );
  }

  return (
    <>
      <div className="flex items-center justify-between gap-4 py-5 font-mono text-xs text-muted">
        <span>{albums.length} albums</span>
        <span>{photos.length} photographs</span>
      </div>

      <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 xl:grid-cols-4">
        {albums.map((album) => {
          const cover = album.photos[0];

          return (
            <button
              key={album.id}
              type="button"
              onClick={() => setActiveAlbumId(album.id)}
              className="group min-w-0 cursor-pointer text-left"
            >
              <div className="relative aspect-[3/2] overflow-hidden">
                <Image
                  src={cover.src}
                  alt={cover.alt}
                  fill
                  sizes="(max-width: 639px) 50vw, (max-width: 1279px) 33vw, 25vw"
                  className="object-cover transition-opacity group-hover:opacity-80"
                />
              </div>

              <div className="mt-3 flex items-center justify-between gap-2">
                <span className="font-sans text-lg font-medium tracking-tight">
                  {album.name}
                </span>

                <span className="shrink-0 font-mono text-xs text-muted">
                  {String(album.photos.length).padStart(2, "0")}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {!albums.length && (
        <p className="py-16 font-mono text-xs text-muted">
          no photographs yet.
        </p>
      )}
    </>
  );
}
