import type { ReactNode, Ref } from "react";

import type { UploadEntry } from "@/types/uploads";

export interface PhotoUploaderProps {
  tagSuggestions: string[];
}

export interface UploadDetailsProps {
  ref: Ref<HTMLDialogElement>;
  entries: UploadEntry[];
  selected: UploadEntry;
  tagSuggestions: string[];
  action: ReactNode;
  onClose: () => void;
  onNavigate: (direction: number) => void;
  onRemove: (entry: UploadEntry) => void;
  onInvalid: (entry: UploadEntry) => void;
}

export interface UploadFrameProps {
  entry: UploadEntry;
  number: string;
  isSelected: boolean;
  onSelect: () => void;
  onRemove: () => void;
}

export interface UploadSheetProps {
  entries: UploadEntry[];
  selectedKey: string;
  onSelect: (entry: UploadEntry) => void;
  onRemove: (entry: UploadEntry) => void;
}
