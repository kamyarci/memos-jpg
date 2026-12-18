import { useEffect, useRef } from "react";
import type { MouseEvent, PointerEvent, UIEvent } from "react";

import { PhotoFrame } from "@/components/gallery/PhotoFrame";
import { getMouseWheelDistance } from "@/lib/gallery/wheel";
import type { PhotoStripProps } from "@/types/gallery";

const dragThreshold = 5;

export function PhotoStrip({
  photos,
  onPhotoSelect,
  onEndReached,
}: PhotoStripProps) {
  const stripRef = useRef<HTMLElement>(null);
  const dragXRef = useRef<number | null>(null);
  const hasDraggedRef = useRef(false);

  useEffect(() => {
    const strip = stripRef.current;

    if (!strip) return;

    function handleWheel(event: WheelEvent) {
      if (!strip || !event.cancelable) return;

      const distance = getMouseWheelDistance(event, strip.clientWidth);
      const end = strip.scrollWidth - strip.clientWidth;
      const canScroll =
        distance < 0 ? strip.scrollLeft > 1 : strip.scrollLeft < end - 1;

      if (distance === 0 || !canScroll) return;

      event.preventDefault();
      strip.scrollLeft += distance;
    }

    strip.addEventListener("wheel", handleWheel, { passive: false });

    return () => strip.removeEventListener("wheel", handleWheel);
  }, []);

  function handleScroll(event: UIEvent<HTMLElement>) {
    const { scrollLeft, clientWidth, scrollWidth } = event.currentTarget;

    if (scrollWidth - scrollLeft - clientWidth < clientWidth * 2) {
      onEndReached();
    }
  }

  function startDrag(event: PointerEvent<HTMLElement>) {
    hasDraggedRef.current = false;
    dragXRef.current =
      event.pointerType === "mouse" && event.button === 0
        ? event.clientX
        : null;
  }

  function drag(event: PointerEvent<HTMLElement>) {
    if (dragXRef.current === null) return;

    if (!(event.buttons & 1)) {
      endDrag();
      return;
    }

    const distance = event.clientX - dragXRef.current;

    if (!hasDraggedRef.current) {
      if (Math.abs(distance) < dragThreshold) return;

      hasDraggedRef.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }

    event.currentTarget.scrollLeft -= distance;
    dragXRef.current = event.clientX;
  }

  function endDrag() {
    dragXRef.current = null;
  }

  function preventClickAfterDrag(event: MouseEvent<HTMLElement>) {
    if (hasDraggedRef.current && event.detail > 0) {
      event.preventDefault();
      event.stopPropagation();
    }
  }

  return (
    <section
      ref={stripRef}
      aria-label="Photo strip"
      onScroll={handleScroll}
      onPointerDown={startDrag}
      onPointerMove={drag}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onClickCapture={preventClickAfterDrag}
      onDragStart={(event) => event.preventDefault()}
      className="-mb-12 flex cursor-grab [scrollbar-width:none] gap-3 overflow-x-auto select-none [--frame-height:clamp(20rem,66vh,44rem)] active:cursor-grabbing has-[+[role=alert]]:mb-0 max-[1050px]:[--frame-height:clamp(17.5rem,50vw,31rem)] max-[500px]:[--frame-height:105vw] [&_button]:cursor-[inherit] [&::-webkit-scrollbar]:hidden"
    >
      {photos.map((photo) => (
        <div
          key={photo.id}
          className="shrink-0"
          style={{
            width: `calc(${photo.width / photo.height} * var(--frame-height))`,
          }}
        >
          <PhotoFrame photo={photo} onPhotoSelect={onPhotoSelect} />
        </div>
      ))}
    </section>
  );
}
