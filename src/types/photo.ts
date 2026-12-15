export interface Photo {
  id: string;
  src: string;
  alt: string;
  width: number;
  height: number;
  year?: number;
  location?: string;
  camera?: string;
  film?: string;
  description?: string;
}
