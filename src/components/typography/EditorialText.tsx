interface EditorialTextProps {
  variant: "intro" | "note";
}

export function EditorialText({ variant }: EditorialTextProps) {
  if (variant === "intro") {
    return (
      <div className="flex min-w-0 flex-col gap-6 px-2 py-4">
        <span className="font-mono text-xs">[vol. 01 — ongoing]</span>

        <div className="flex flex-1 flex-col justify-center">
          <h1 className="flex w-full flex-col">
            <span className="self-start font-sans text-6xl leading-[0.9] font-bold tracking-[-0.07em] xl:text-7xl 2xl:text-8xl">
              IN NO
            </span>

            <span className="mt-3 self-center font-serif text-5xl leading-none italic sm:text-4xl xl:text-5xl 2xl:text-6xl">
              particular
            </span>

            <span className="mt-2 self-end font-sans text-6xl leading-[0.9] font-bold tracking-[-0.07em] xl:text-7xl 2xl:text-8xl">
              ORDER.
            </span>
          </h1>

          <span className="mt-4 self-end font-mono text-xs">
            collected along the way.
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-w-0 flex-col justify-center gap-4 px-2 py-4">
      <span className="font-mono text-xs">[the things we keep]</span>

      <p className="font-serif text-4xl leading-none italic xl:text-5xl 2xl:text-6xl">
        Things I want to remember.
      </p>

      <span className="font-mono text-xs">in case memory fails me.</span>
    </div>
  );
}
