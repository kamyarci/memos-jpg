import { expect, test } from "vitest";

import { getEditorialRows } from "@/data/editorial-layout";

test.each([0, 1, 2, 35, 36, 37, 72, 73, 150])(
  "places %i photos once and in order",
  (count) => {
    const places = getEditorialRows(count)
      .flat()
      .map(Number)
      .filter((place) => place > 0 && place <= count);

    expect(places).toEqual(Array.from({ length: count }, (_, i) => i + 1));
  },
);
