"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  useTransition,
  type ReactNode,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { Minus, Plus } from "lucide-react";

import type { Photo } from "@/types/photo";

interface ZoomableImageProps {
  photo: Photo;
  header?: ReactNode;
  caption?: ReactNode;
  navigation?: ReactNode;
}

interface Point {
  x: number;
  y: number;
}

interface Viewport {
  width: number;
  height: number;
  pixelRatio: number;
}

const fitView = { zoom: 1, x: 0, y: 0 };
const center: Point = { x: 0, y: 0 };
const zoomStep = 1.5;
const panStep = 80;
const clickTolerance = 4;

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

const getDistance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

const getMiddle = (a: Point, b: Point) => ({
  x: (a.x + b.x) / 2,
  y: (a.y + b.y) / 2,
});

export function ZoomableImage({
  photo,
  header,
  caption,
  navigation,
}: ZoomableImageProps) {
  const router = useRouter();
  const [isReloading, startReload] = useTransition();
  const [failedSrc, setFailedSrc] = useState("");
  const [viewport, setViewport] = useState<Viewport | null>(null);
  const [view, setView] = useState(fitView);
  const [viewedSrc, setViewedSrc] = useState(photo.src);
  const areaRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, Point>());
  const dragDistance = useRef(0);

  if (viewedSrc !== photo.src) {
    setViewedSrc(photo.src);
    setView(fitView);
  }

  const hasFailed = failedSrc === photo.src;

  const fit = viewport
    ? Math.min(
        viewport.width / photo.width,
        viewport.height / photo.height,
        1 / viewport.pixelRatio,
      )
    : 0;

  const frameWidth = photo.width * fit;
  const frameHeight = photo.height * fit;

  const controlsWidth = viewport
    ? Math.max(frameWidth, Math.min(340, viewport.width))
    : undefined;
  const fullSizeZoom = viewport && fit ? 1 / (fit * viewport.pixelRatio) : 1;
  const maxZoom = fullSizeZoom * 2;

  const zoom = clamp(view.zoom, 1, maxZoom);
  const { x, y } = keepInside(view, zoom);
  const isZoomed = zoom > 1;

  function keepInside(position: Point, nextZoom: number) {
    if (!viewport) return center;

    const limitX = Math.max(0, (photo.width * fit * nextZoom - frameWidth) / 2);

    const limitY = Math.max(
      0,
      (photo.height * fit * nextZoom - frameHeight) / 2,
    );

    return {
      x: clamp(position.x, -limitX, limitX),
      y: clamp(position.y, -limitY, limitY),
    };
  }

  function changeView(
    getNextZoom: (zoom: number) => number,
    from: Point,
    to = from,
  ) {
    setView((current) => {
      const nextZoom = clamp(getNextZoom(current.zoom), 1, maxZoom);
      const ratio = nextZoom / current.zoom;

      return {
        zoom: nextZoom,
        ...keepInside(
          {
            x: to.x - (from.x - current.x) * ratio,
            y: to.y - (from.y - current.y) * ratio,
          },
          nextZoom,
        ),
      };
    });
  }

  function getPoint(event: { clientX: number; clientY: number }): Point {
    const area = areaRef.current!.getBoundingClientRect();

    return {
      x: event.clientX - area.left - area.width / 2,
      y: event.clientY - area.top - area.height / 2,
    };
  }

  const handleWheel = useEffectEvent((event: WheelEvent) => {
    event.preventDefault();

    const delta = event.deltaMode === 1 ? event.deltaY * 16 : event.deltaY;
    const speed = event.ctrlKey ? 0.01 : 0.002;

    changeView(
      (current) => current * Math.exp(-delta * speed),
      getPoint(event),
    );
  });

  useEffect(() => {
    const area = areaRef.current;
    const measure = measureRef.current;

    if (!area || !measure) return;

    const observer = new ResizeObserver(([{ contentRect }]) =>
      setViewport({
        width: contentRect.width,
        height: contentRect.height,
        pixelRatio: window.devicePixelRatio,
      }),
    );
    const onWheel = (event: WheelEvent) => handleWheel(event);

    observer.observe(measure);
    area.addEventListener("wheel", onWheel, { passive: false });

    return () => {
      observer.disconnect();
      area.removeEventListener("wheel", onWheel);
    };
  }, []);

  function handlePointerDown(event: PointerEvent) {
    if (event.button !== 0) return;

    if (pointers.current.size === 0) dragDistance.current = 0;

    pointers.current.set(event.pointerId, getPoint(event));
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event: PointerEvent) {
    const previous = pointers.current.get(event.pointerId);

    if (!previous) return;

    const next = getPoint(event);
    const other = [...pointers.current].find(
      ([id]) => id !== event.pointerId,
    )?.[1];

    pointers.current.set(event.pointerId, next);
    dragDistance.current += getDistance(previous, next);

    if (other) {
      const ratio =
        getDistance(next, other) / Math.max(1, getDistance(previous, other));

      dragDistance.current = Infinity;
      changeView(
        (current) => current * ratio,
        getMiddle(previous, other),
        getMiddle(next, other),
      );
    } else {
      changeView((current) => current, previous, next);
    }
  }

  function handlePointerUp(event: PointerEvent) {
    if (!pointers.current.delete(event.pointerId)) return;

    if (pointers.current.size > 0 || dragDistance.current > clickTolerance) {
      return;
    }

    const target = fullSizeZoom > 1.05 ? fullSizeZoom : 2;

    changeView(() => (isZoomed ? 1 : target), getPoint(event));
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.ctrlKey || event.metaKey || event.altKey) return;

    const directions: Record<string, Point> = {
      ArrowLeft: { x: panStep, y: 0 },
      ArrowRight: { x: -panStep, y: 0 },
      ArrowUp: { x: 0, y: panStep },
      ArrowDown: { x: 0, y: -panStep },
    };
    const direction = directions[event.key];

    if (direction && isZoomed) {
      changeView((current) => current, center, direction);
    } else if (event.key === "+" || event.key === "=") {
      changeView((current) => current * zoomStep, center);
    } else if (event.key === "-") {
      changeView((current) => current / zoomStep, center);
    } else if (event.key === "0") {
      changeView(() => 1, center);
    } else {
      return;
    }

    event.preventDefault();
    event.stopPropagation();
  }

  return (
    <div
      className="relative flex h-full min-h-0 flex-col items-center justify-center"
      onKeyDown={handleKeyDown}
    >
      <div
        ref={measureRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-12 bottom-28 max-[500px]:bottom-32"
      />

      <div
        className="flex max-w-full flex-col gap-3"
        style={{ width: controlsWidth }}
      >
        {header}

        <div
          ref={areaRef}
          role="group"
          tabIndex={0}
          aria-label="Photograph. Use plus and minus to zoom, arrows to move."
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={(event) => pointers.current.delete(event.pointerId)}
          className={`relative mx-auto touch-none overflow-hidden select-none focus-visible:outline focus-visible:outline-ink/40 ${
            isZoomed ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in"
          }`}
          style={{
            width: frameWidth,
            height: frameHeight,
          }}
        >
          {viewport && !hasFailed && (
            <Image
              key={photo.src}
              src={photo.src}
              alt={photo.alt}
              width={photo.width}
              height={photo.height}
              unoptimized
              loading="eager"
              draggable={false}
              onError={() => setFailedSrc(photo.src)}
              className="absolute top-1/2 left-1/2 max-w-none"
              style={{
                width: photo.width * fit * zoom,
                height: photo.height * fit * zoom,
                transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))`,
              }}
            />
          )}

          {hasFailed && (
            <div
              role="alert"
              className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-white p-4 text-center font-mono text-xs"
            >
              <p>Unable to load photograph.</p>

              <button
                type="button"
                disabled={isReloading}
                onClick={() => startReload(() => router.refresh())}
                className="cursor-pointer hover:underline disabled:opacity-50"
              >
                {isReloading ? "reloading..." : "reload photograph →"}
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
          {caption}

          <div className="ml-auto flex shrink-0 items-center gap-1 font-mono text-xs">
            <button
              type="button"
              onClick={() =>
                changeView((current) => current / zoomStep, center)
              }
              disabled={!isZoomed}
              aria-label="Zoom out"
              className="cursor-pointer p-2 hover:opacity-50 disabled:opacity-30"
            >
              <Minus size={16} strokeWidth={1.5} />
            </button>

            <button
              type="button"
              onClick={() => changeView(() => fullSizeZoom, center)}
              aria-label="Show photograph at 100%"
              className="w-12 cursor-pointer py-2 text-center"
            >
              {viewport && Math.round(fit * zoom * viewport.pixelRatio * 100)}%
            </button>

            <button
              type="button"
              onClick={() =>
                changeView((current) => current * zoomStep, center)
              }
              disabled={zoom >= maxZoom}
              aria-label="Zoom in"
              className="cursor-pointer p-2 hover:opacity-50 disabled:opacity-30"
            >
              <Plus size={16} strokeWidth={1.5} />
            </button>
          </div>
        </div>

        {navigation}
      </div>
    </div>
  );
}
