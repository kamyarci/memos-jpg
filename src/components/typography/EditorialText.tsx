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
            <span className="self-start font-sans text-[clamp(2.8rem,6vw,6.5rem)] leading-[0.9] font-bold tracking-[-0.07em]">
              IN NO
            </span>

            <span className="mt-3 self-center font-serif text-[clamp(2.2rem,4.2vw,4.8rem)] leading-none italic">
              particular
            </span>

            <span className="mt-2 self-end font-sans text-[clamp(3rem,6vw,6.8rem)] leading-[0.9] font-bold tracking-[-0.07em]">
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

      <p className="font-serif text-[clamp(2rem,3.5vw,4rem)] leading-none italic">
        Things I want to remember.
      </p>

      <span className="font-mono text-xs">in case memory fails me.</span>
    </div>
  );
}
