interface EditorialTextProps {
  variant: "intro" | "note";
}

export function EditorialText({ variant }: EditorialTextProps) {
  if (variant === "intro") {
    return (
      <div className="@container flex min-w-0 flex-col gap-6 px-2 py-4 max-[500px]:px-0">
        <span className="font-mono text-xs">[vol. 01 — ongoing]</span>

        <div className="flex flex-1 flex-col justify-center">
          <h1 className="flex w-full flex-col">
            <span className="self-start font-sans text-[min(27cqw,6rem)] leading-[0.9] font-bold tracking-[-0.07em] max-[500px]:text-[18cqw]">
              IN NO
            </span>

            <span className="mt-3 self-center font-serif text-[min(18cqw,3.75rem)] leading-none italic max-[500px]:text-[14cqw]">
              particular
            </span>

            <span className="mt-2 self-end font-sans text-[min(27cqw,6rem)] leading-[0.9] font-bold tracking-[-0.07em] max-[500px]:text-[18cqw]">
              ORDER.
            </span>
          </h1>

          <span className="mt-4 self-end text-right font-mono text-xs">
            collected along the way.
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="@container flex min-w-0 flex-col justify-center gap-4 px-2 py-4 max-[500px]:px-0">
      <span className="font-mono text-xs">[the things we keep]</span>

      <p className="font-serif text-[min(17cqw,3.75rem)] leading-none italic max-[500px]:text-[11cqw]">
        Things I want to remember.
      </p>

      <span className="font-mono text-xs">in case memory fails me.</span>
    </div>
  );
}
