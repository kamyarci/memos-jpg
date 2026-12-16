"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

const perforations = 100;
const requiredClicks = 3;
const clickInterval = 1500;

const perforationClass = "h-3 w-6 shrink-0 rounded-[3px] bg-paper";

export function SecretFilmStrip() {
  const router = useRouter();

  const stripRef = useRef<HTMLDivElement>(null);
  const clicksRef = useRef<number[]>([]);

  const [lastVisibleIndex, setLastVisibleIndex] = useState(-1);

  useEffect(() => {
    const strip = stripRef.current;

    if (!strip) return;

    function findLastVisible() {
      if (!strip) return;

      const bounds = strip.getBoundingClientRect();
      const children = Array.from(strip.children);

      for (let index = children.length - 1; index >= 0; index--) {
        const rect = children[index].getBoundingClientRect();

        if (
          rect.left >= bounds.left - 0.5 &&
          rect.right <= bounds.right + 0.5
        ) {
          setLastVisibleIndex(index);
          return;
        }
      }

      setLastVisibleIndex(-1);
    }

    const observer = new ResizeObserver(findLastVisible);

    observer.observe(strip);
    findLastVisible();

    return () => observer.disconnect();
  }, []);

  function handleSecretClick() {
    const now = Date.now();

    clicksRef.current = clicksRef.current.filter(
      (click) => now - click <= clickInterval,
    );

    clicksRef.current.push(now);

    if (clicksRef.current.length >= requiredClicks) {
      clicksRef.current = [];
      router.push("/login");
    }
  }

  return (
    <div
      ref={stripRef}
      className="pointer-events-none absolute inset-x-0 bottom-2 flex justify-center gap-4 overflow-hidden opacity-65"
    >
      {Array.from({ length: perforations }, (_, index) =>
        index === lastVisibleIndex ? (
          <button
            key={index}
            type="button"
            onClick={handleSecretClick}
            aria-label="Open private access by pressing three times"
            className={`${perforationClass} pointer-events-auto cursor-default touch-manipulation border-0 p-0`}
          />
        ) : (
          <span key={index} aria-hidden="true" className={perforationClass} />
        ),
      )}
    </div>
  );
}
