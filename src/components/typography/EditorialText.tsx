interface EditorialTextProps {
  variant: "intro" | "note";
}

export function EditorialText({ variant }: EditorialTextProps) {
  if (variant === "intro") {
    return (
      <div className="flex min-w-0 flex-col justify-between gap-4 px-2 py-4">
        <span className="font-mono text-xs">[vol. 01 — ongoing]</span>

        <div>
          <h1 className="font-sans text-[clamp(2rem,4vw,5rem)] leading-[0.85] font-bold tracking-tighter">
            LIFE
            <br />
            ON FILM.
          </h1>

          <p className="mt-4 font-serif text-[clamp(1.5rem,2.5vw,3rem)] italic">
            An ongoing diary.
          </p>
        </div>

        <span className="font-mono text-xs">an independent photo archive.</span>
      </div>
    );
  }

  return (
    <div className="flex min-w-0 flex-col justify-center gap-4 px-2 py-4">
      <span className="font-mono text-xs">[the things we keep]</span>

      <p className="font-serif text-[clamp(2rem,3.5vw,4rem)] leading-none italic">
        Things I wanted to remember.
      </p>

      <span className="font-mono text-xs">analog in origin. digital in form.</span>
    </div>
  );
}
