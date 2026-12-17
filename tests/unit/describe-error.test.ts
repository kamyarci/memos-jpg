import { expect, test } from "vitest";

import { describeError } from "@/lib/describe-error";

test("includes the code of the original error and nothing else from it", () => {
  const error = new Error("Unable to save photo.", {
    cause: { code: "42501", details: "private" },
  });

  expect(describeError(error)).toBe("Error / Unable to save photo. / 42501");
});

test.each([
  ["no cause", new Error("Failed."), "Error / Failed."],
  ["an empty cause", new Error("Failed.", { cause: null }), "Error / Failed."],
  ["a value that is not an error", "secret", "unknown"],
])("describes %s", (_, error, description) => {
  expect(describeError(error)).toBe(description);
});
