"use client";

import Image from "next/image";
import {
  startTransition,
  useRef,
  useState,
  useSyncExternalStore,
  useTransition,
  type DragEvent,
  type KeyboardEvent,
} from "react";

import { reorderPhotosAction } from "@/actions/photo.actions";
import { AdminLightbox } from "@/components/admin/photos/AdminLightbox";
import { PhotoEditor } from "@/components/admin/photos/PhotoEditor";
import { PhotoPagination } from "@/components/admin/photos/PhotoPagination";
import {
  OrderToolbar,
  PhotoToolbar,
} from "@/components/admin/photos/PhotoToolbar";
import type { AdminPhoto } from "@/types/photo";

interface PhotoGridProps {
  photos: AdminPhoto[];
}

const singleColumnQuery = "(width <= 500px)";

function subscribeToColumns(onChange: () => void) {
  const query = window.matchMedia(singleColumnQuery);

  query.addEventListener("change", onChange);

  return () => query.removeEventListener("change", onChange);
}

function usePhotosPerPage() {
  const isSingleColumn = useSyncExternalStore(
    subscribeToColumns,
    () => window.matchMedia(singleColumnQuery).matches,
    () => false,
  );

  return isSingleColumn ? 6 : 20;
}

const getStatus = (photo: AdminPhoto) =>
  photo.isPublished ? "published" : "draft";

function applyOrder(photos: AdminPhoto[], ids: string[] | null) {
  if (!ids) return photos;

  const places = new Map(ids.map((id, index) => [id, index]));

  return photos.toSorted(
    (a, b) =>
      (places.get(a.id) ?? ids.length) - (places.get(b.id) ?? ids.length),
  );
}

function getUsedTags(photos: AdminPhoto[]) {
  const uses = new Map<string, number>();

  for (const tag of photos.flatMap(({ details }) => details.tags)) {
    uses.set(tag, (uses.get(tag) ?? 0) + 1);
  }

  return [...uses]
    .sort(([a, usesA], [b, usesB]) => usesB - usesA || a.localeCompare(b))
    .map(([tag]) => tag);
}

export function PhotoGrid({ photos: savedPhotos }: PhotoGridProps) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [requestedIndex, setRequestedIndex] = useState(0);
  const photosPerPage = usePhotosPerPage();
  const [checkedIds, setCheckedIds] = useState<string[] | null>(null);
  const [newOrder, setNewOrder] = useState<string[] | null>(null);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [orderError, setOrderError] = useState("");
  const [isSavingOrder, startSavingOrder] = useTransition();
  const orderBeforeDrag = useRef<string[] | null>(null);

  const photos = applyOrder(savedPhotos, newOrder);
  const isReordered = photos.some(({ id }, i) => id !== savedPhotos[i].id);
  const canReorder = !checkedIds && !isSavingOrder && photos.length > 1;

  const pageCount = Math.max(1, Math.ceil(photos.length / photosPerPage));
  const page = Math.min(
    Math.floor(requestedIndex / photosPerPage),
    pageCount - 1,
  );
  const pageStart = page * photosPerPage;
  const pagePhotos = photos.slice(pageStart, pageStart + photosPerPage);

  const openIndex = photos.findIndex(({ id }) => id === openId);
  const openPhoto = photos[openIndex];
  const editingIndex = photos.findIndex(({ id }) => id === editingId);
  const editingPhoto = photos[editingIndex];
  const selection =
    checkedIds && photos.filter(({ id }) => checkedIds.includes(id));

  function handlePhotoClick(id: string) {
    if (!checkedIds) {
      setOpenId(id);
      return;
    }

    setCheckedIds(
      checkedIds.includes(id)
        ? checkedIds.filter((checkedId) => checkedId !== id)
        : [...checkedIds, id],
    );
  }

  function navigatePhoto(direction: number) {
    const index = (openIndex + direction + photos.length) % photos.length;

    setOpenId(photos[index].id);
    setRequestedIndex(index);
  }

  function movePhoto(id: string, index: number) {
    if (index < 0 || index >= photos.length) return;

    const ids = photos.map((photo) => photo.id).filter((item) => item !== id);

    ids.splice(index, 0, id);
    setOrderError("");
    setNewOrder(ids);
    setRequestedIndex(index);
  }

  function changePage(nextPage: number) {
    setRequestedIndex(nextPage * photosPerPage);
    window.scrollTo({ top: 0 });
  }

  function dragToPage(nextPage: number) {
    if (!draggedId) return;

    movePhoto(
      draggedId,
      nextPage > page ? nextPage * photosPerPage : pageStart - 1,
    );
  }

  function handleDragStart(event: DragEvent, id: string) {
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", "");
    orderBeforeDrag.current = newOrder;
    setDraggedId(id);
  }

  function handleDragEnd(event: DragEvent) {
    if (event.dataTransfer.dropEffect === "none") {
      setNewOrder(orderBeforeDrag.current);
    }

    setDraggedId(null);
  }

  function handleKeyDown(event: KeyboardEvent, id: string, index: number) {
    if (!canReorder || !event.shiftKey) return;

    if (event.key === "ArrowLeft") movePhoto(id, index - 1);
    else if (event.key === "ArrowRight") movePhoto(id, index + 1);
    else return;

    event.preventDefault();
  }

  function saveOrder() {
    const ids = photos.map(({ id }) => id);

    setOrderError("");
    startSavingOrder(async () => {
      const { error } = await reorderPhotosAction(ids).catch(() => ({
        error: "Connection lost. Try again.",
      }));

      if (error) setOrderError(error);
      else startTransition(() => setNewOrder(null));
    });
  }

  return (
    <>
      {isReordered ? (
        <OrderToolbar
          isSaving={isSavingOrder}
          error={orderError}
          onCancel={() => {
            setOrderError("");
            setNewOrder(null);
          }}
          onSave={saveOrder}
        />
      ) : (
        <PhotoToolbar
          photos={photos}
          selection={selection}
          onSelectionChange={setCheckedIds}
        />
      )}

      <div
        onDragOver={(event) => {
          if (draggedId) event.preventDefault();
        }}
        onDrop={(event) => event.preventDefault()}
      >
        <ul className="grid grid-cols-5 items-start gap-x-6 gap-y-8 max-[1050px]:grid-cols-[repeat(auto-fill,minmax(max(8.5rem,18%),1fr))] max-[1050px]:gap-x-4 max-[500px]:grid-cols-1 max-[500px]:gap-y-5">
          {pagePhotos.map((photo, pageIndex) => {
            const index = pageStart + pageIndex;

            return (
              <li
                key={photo.id}
                draggable={canReorder}
                onDragStart={(event) => handleDragStart(event, photo.id)}
                onDragEnter={() => {
                  if (draggedId && draggedId !== photo.id) {
                    movePhoto(draggedId, index);
                  }
                }}
                onDragEnd={handleDragEnd}
                className={`min-w-0 ${draggedId === photo.id ? "opacity-40" : ""}`}
              >
                <button
                  type="button"
                  onClick={() => handlePhotoClick(photo.id)}
                  onKeyDown={(event) => handleKeyDown(event, photo.id, index)}
                  aria-pressed={
                    selection ? selection.includes(photo) : undefined
                  }
                  aria-label={`${selection ? "Select" : "View"} photograph ${index + 1}`}
                  className={`flex aspect-[4/3] w-full items-center justify-center max-[500px]:aspect-auto ${
                    selection ? "cursor-pointer" : "cursor-zoom-in"
                  } ${selection && !selection.includes(photo) ? "opacity-40" : ""}`}
                >
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    width={photo.width}
                    height={photo.height}
                    unoptimized
                    draggable={false}
                    className="h-full w-full object-contain max-[500px]:h-auto max-[500px]:max-h-[75vw]"
                  />
                </button>

                <p className="mt-2 text-center font-mono text-xs">
                  <span
                    className={
                      selection?.includes(photo) ? "bg-ink text-white" : ""
                    }
                  >
                    [{String(index + 1).padStart(2, "0")}]
                  </span>{" "}
                  <span className="text-muted">{getStatus(photo)}</span>
                  {!selection && (
                    <>
                      {" "}
                      <button
                        type="button"
                        onClick={() => setEditingId(photo.id)}
                        aria-label="Edit photograph"
                        className="cursor-pointer text-muted transition-colors hover:text-ink"
                      >
                        <svg
                          width={12}
                          height={12}
                          viewBox="0 0 16 16"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={1}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M4 9.5L9.5 4Q11 2.5 12.5 4L13 4.5Q14 5.5 12.5 7L7 12.5L3 13.5Z" />
                          <path d="M8.8 4.7L11.8 7.7" />
                        </svg>
                      </button>
                    </>
                  )}
                </p>
              </li>
            );
          })}
        </ul>

        <PhotoPagination
          page={page}
          pageCount={pageCount}
          onPageChange={changePage}
          onDragToPage={dragToPage}
        />
      </div>

      {openPhoto && (
        <AdminLightbox
          photo={openPhoto}
          index={openIndex}
          total={photos.length}
          onClose={() => setOpenId(null)}
          onEdit={() => setEditingId(openPhoto.id)}
          onPrevious={() => navigatePhoto(-1)}
          onNext={() => navigatePhoto(1)}
        />
      )}

      {editingPhoto && (
        <PhotoEditor
          key={editingPhoto.id}
          photo={editingPhoto}
          index={editingIndex}
          tagSuggestions={getUsedTags(photos)}
          onClose={() => setEditingId(null)}
        />
      )}
    </>
  );
}
