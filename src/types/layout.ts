import type { ReactNode } from "react";

export interface MessageScreenProps {
  title: string;
  children: ReactNode;
}

export interface ErrorPageProps {
  retry: () => void;
}
