import { useSyncExternalStore } from "react";

import {
  photosPerPage,
  photosPerSingleColumnPage,
} from "@/data/admin-pagination";
import { singleColumnQuery } from "@/data/media-queries";

function subscribeToColumns(onChange: () => void) {
  const query = window.matchMedia(singleColumnQuery);

  query.addEventListener("change", onChange);

  return () => query.removeEventListener("change", onChange);
}

export function usePhotosPerPage() {
  const isSingleColumn = useSyncExternalStore(
    subscribeToColumns,
    () => window.matchMedia(singleColumnQuery).matches,
    () => false,
  );

  return isSingleColumn ? photosPerSingleColumnPage : photosPerPage;
}
