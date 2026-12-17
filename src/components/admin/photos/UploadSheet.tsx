"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { X } from "lucide-react";

import { formatNumber } from "@/lib/format";
import {
  getStatusLabel,
  isEditable,
  type UploadEntry,
} from "@/lib/uploads/entry";

interface UploadFrameProps {
  entry: UploadEntry;
  number: string;
  isSelected: boolean;
  onSelect: () => void;
  onRemove: () => void;
}

function UploadFrame({
  entry,
  number,
  isSelected,
  onSelect,
  onRemove,
}: UploadFrameProps) {
  const frameRef = useRef<HTMLLIElement>(null);

  useEffect(() => {
    if (isSelected) frameRef.current?.scrollIntoView({ block: "nearest" });
  }, [isSelected]);

  return (
    <li ref={frameRef} className="min-w-0 scroll-my-2">
      <button
        type="button"
        onClick={onSelect}
        aria-current={isSelected}
        aria-label={`Photograph ${number}, ${entry.file.name}`}
        className="group flex aspect-[4/3] w-full cursor-pointer items-end outline-none"
      >
        <Image
          src={entry.previewUrl}
          alt=""
          width={400}
          height={300}
          unoptimized
          className={`h-auto max-h-full w-auto max-w-full outline-offset-3 outline-ink group-focus-visible:outline-2 ${
            isSelected ? "outline" : ""
          }`}
        />
      </button>

      <div className="mt-2 flex h-6 items-center justify-between">
        <span className={isSelected ? "bg-ink px-1 text-white" : ""}>
          {number}
        </span>

        {isEditable(entry) && (
          <button
            type="button"
            onClick={onRemove}
            aria-label={`Remove ${entry.file.name}`}
            className="-mr-2 cursor-pointer p-2 text-muted hover:text-ink"
          >
            <X size={14} strokeWidth={1.5} />
          </button>
        )}
      </div>

      <p className={entry.status === "failed" ? "text-red-700" : "text-muted"}>
        {getStatusLabel(entry)}
      </p>
    </li>
  );
}

interface UploadSheetProps {
  entries: UploadEntry[];
  selectedKey: string;
  onSelect: (entry: UploadEntry) => void;
  onRemove: (entry: UploadEntry) => void;
}

export function UploadSheet({
  entries,
  selectedKey,
  onSelect,
  onRemove,
}: UploadSheetProps) {
  return (
    <ul
      aria-label="Contact sheet"
      className="grid min-h-0 flex-1 grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] content-start gap-x-5 gap-y-6 overflow-x-hidden overflow-y-auto overscroll-contain p-1.5 font-mono text-xs max-[1050px]:grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] max-[500px]:grid-cols-2 max-[400px]:gap-x-3"
    >
      {entries.map((entry, index) => (
        <UploadFrame
          key={entry.key}
          entry={entry}
          number={formatNumber(index + 1)}
          isSelected={entry.key === selectedKey}
          onSelect={() => onSelect(entry)}
          onRemove={() => onRemove(entry)}
        />
      ))}
    </ul>
  );
}
