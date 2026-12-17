import type { ComponentProps, ReactNode } from "react";

import type { AdminPhoto, PhotoDetails } from "@/types/photo";

export interface PhotoGridProps {
  photos: AdminPhoto[];
  storage: ReactNode;
}

export interface OrderToolbarProps {
  isSaving: boolean;
  error: string;
  onCancel: () => void;
  onSave: () => void;
}

export interface PhotoToolbarProps {
  photos: AdminPhoto[];
  storage: ReactNode;
  selection: AdminPhoto[] | null;
  onSelectionChange: (ids: string[] | null) => void;
}

export interface PhotoPaginationProps {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  onDragToPage: (page: number) => void;
}

export interface PhotoEditorProps {
  photo: AdminPhoto;
  index: number;
  tagSuggestions: string[];
  onClose: () => void;
}

export interface PhotoDetailsFieldsProps {
  namePrefix?: string;
  details?: PhotoDetails;
  tagSuggestions?: string[];
}

export interface TextFieldProps extends ComponentProps<"input"> {
  label: string;
}

export interface TagsFieldProps {
  name: string;
  defaultTags?: string[];
  suggestions?: string[];
}

export interface StorageMeterProps {
  label: string;
  percentage?: number;
}
