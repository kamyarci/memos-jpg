import type { Photo } from "@/types/photo";

const dimensions = [
  [1208, 801],
  [1500, 982],
  [1207, 771],
  [1200, 794],
  [733, 1104],
  [726, 1101],
  [1207, 797],
  [1207, 802],
  [1207, 813],
  [1204, 795],
  [744, 1101],
  [1208, 818],
  [1209, 813],
  [1209, 809],
  [1207, 798],
  [1208, 796],
  [1209, 797],
  [1207, 800],
  [1207, 803],
  [1209, 799],
  [1210, 798],
  [1207, 796],
  [824, 1104],
  [1209, 799],
  [1207, 801],
  [1209, 810],
] as const;

export const photos: Photo[] = dimensions.map(([width, height], index) => {
  const id = String(index + 1).padStart(2, "0");

  return {
    id,
    src: `/images/photo-${id}.png`,
    alt: `Photograph ${id}`,
    width,
    height,
  };
});
