"use client";

import { useState } from "react";
import { flushSync } from "react-dom";

import { ContactSheet } from "@/components/gallery/ContactSheet";
import { EditorialGrid } from "@/components/gallery/EditorialGrid";
import { GalleryToolbar } from "@/components/gallery/GalleryToolbar";
import { Lightbox } from "@/components/gallery/Lightbox";
import { PhotoStrip } from "@/components/gallery/PhotoStrip";
import { RollNavigation } from "@/components/gallery/RollNavigation";
import { photographsPerRoll } from "@/data/gallery-pagination";
import { formatNumber } from "@/lib/format";
import { fetchRoll } from "@/lib/gallery/client";
import type { GalleryRoll, GalleryView, GalleryProps } from "@/types/gallery";
import type { Photo } from "@/types/photo";

export function Gallery({ initialRoll }: GalleryProps) {
  const [view, setView] = useState<GalleryView>("editorial");

  const [rolls, setRolls] = useState<Record<number, GalleryRoll>>({
    1: initialRoll,
  });

  const [editorialRoll, setEditorialRoll] = useState(1);
  const [contactRoll, setContactRoll] = useState(1);
  const [total, setTotal] = useState(initialRoll.total);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const totalRolls = Math.max(1, Math.ceil(total / photographsPerRoll));

  const editorialPhotos = Array.from(
    { length: editorialRoll },
    (_, index) => rolls[index + 1]?.photos ?? [],
  ).flat();

  const photos =
    view === "contact-sheet"
      ? (rolls[contactRoll]?.photos ?? [])
      : editorialPhotos;

  async function loadRoll(roll: number, targetView: GalleryView) {
    if (isLoading || roll < 1 || roll > totalRolls) return;

    setIsLoading(true);
    setError("");
    setSelectedIndex(null);

    try {
      const result = rolls[roll] ?? (await fetchRoll(roll));

      if (result.photos.length === 0) {
        setTotal(result.total);
        return;
      }

      const scrollPosition = targetView === "editorial" ? window.scrollY : 0;

      flushSync(() => {
        setRolls((current) => ({
          ...current,
          [roll]: result,
        }));

        setTotal(result.total);

        if (targetView === "editorial") {
          setEditorialRoll(roll);
        } else {
          setContactRoll(roll);
        }
      });

      window.scrollTo({
        top: scrollPosition,
        behavior: "instant",
      });
    } catch {
      setError("Unable to load photographs. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  function changeView(nextView: GalleryView) {
    if (isLoading) return;

    setSelectedIndex(null);
    setError("");
    setView(nextView);
  }

  function openPhoto(photo: Photo) {
    const index = photos.findIndex((item) => item.id === photo.id);

    if (index !== -1) {
      setSelectedIndex(index);
    }
  }

  function navigatePhoto(direction: number) {
    setSelectedIndex((current) => {
      if (current === null || photos.length === 0) return null;

      return (current + direction + photos.length) % photos.length;
    });
  }

  const selectedPhoto = selectedIndex !== null ? photos[selectedIndex] : null;

  return (
    <>
      <GalleryToolbar
        photoCount={total}
        view={view}
        onViewChange={changeView}
      />

      {view === "editorial" ? (
        <>
          <EditorialGrid photos={editorialPhotos} onPhotoSelect={openPhoto} />

          {total > 0 && (
            <RollNavigation
              roll={editorialRoll}
              loaded={editorialPhotos.length}
              total={total}
              hasMore={editorialRoll < totalRolls}
              isLoading={isLoading}
              onAdvance={() => loadRoll(editorialRoll + 1, "editorial")}
            />
          )}
        </>
      ) : view === "strip" ? (
        <PhotoStrip
          photos={editorialPhotos}
          onPhotoSelect={openPhoto}
          onEndReached={() => loadRoll(editorialRoll + 1, "editorial")}
        />
      ) : (
        <>
          <ContactSheet photos={photos} onPhotoSelect={openPhoto} />

          {totalRolls > 1 && (
            <nav
              aria-label="Contact sheet pagination"
              className="flex items-center justify-center gap-6 py-10 font-mono text-xs max-[400px]:gap-3"
            >
              <button
                type="button"
                disabled={isLoading || contactRoll === 1}
                onClick={() => loadRoll(contactRoll - 1, "contact-sheet")}
                className="cursor-pointer hover:opacity-60 disabled:cursor-default disabled:opacity-30"
              >
                ‹ previous
              </button>

              <span>
                [{formatNumber(contactRoll)} / {formatNumber(totalRolls)}]
              </span>

              <button
                type="button"
                disabled={isLoading || contactRoll >= totalRolls}
                onClick={() => loadRoll(contactRoll + 1, "contact-sheet")}
                className="cursor-pointer hover:opacity-60 disabled:cursor-default disabled:opacity-30"
              >
                next ›
              </button>
            </nav>
          )}
        </>
      )}

      {error && (
        <p
          role="alert"
          className="py-4 text-center font-mono text-xs text-red-700"
        >
          {error}
        </p>
      )}

      {selectedPhoto && selectedIndex !== null && (
        <Lightbox
          photo={selectedPhoto}
          index={selectedIndex}
          total={photos.length}
          onClose={() => setSelectedIndex(null)}
          onPrevious={() => navigatePhoto(-1)}
          onNext={() => navigatePhoto(1)}
        />
      )}
    </>
  );
}
