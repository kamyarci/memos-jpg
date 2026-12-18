import { SecretFilmStrip } from "@/components/layout/SecretFilmStrip";
import { perforationClass, perforations } from "@/data/film-strip";

export function Footer() {
  return (
    <footer className="mt-6">
      <div className="flex items-center justify-between gap-4 px-8 py-4 max-[1050px]:px-6 max-[500px]:px-4">
        <span className="font-mono text-xs">
          take the long way home. <br />
          enjoy life a little more.
        </span>

        <a
          href="#top"
          className="shrink-0 self-end font-mono text-xs hover:opacity-50"
        >
          back to top ↑
        </a>
      </div>

      <div className="relative overflow-hidden bg-[#181818] px-6 py-9 text-paper [--paper:#f2f1ec] max-[500px]:px-4">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-2 flex justify-center gap-4 overflow-hidden opacity-65"
        >
          {Array.from({ length: perforations }, (_, index) => (
            <span key={index} className={perforationClass} />
          ))}
        </div>

        <div className="@container mx-auto flex w-full max-w-xl flex-col">
          <span className="mb-3 font-mono text-xs">[end of roll]</span>

          <div className="flex flex-col">
            <span className="ml-[6%] self-start font-serif text-[13cqw] leading-[0.85] italic">
              to be
            </span>

            <span className="self-end font-sans text-[16cqw] leading-[0.9] font-bold tracking-[-0.06em]">
              CONTINUED.
            </span>

            <span className="mt-2 self-end font-mono text-xs text-paper/60">
              until the next roll.
            </span>
          </div>
        </div>

        <SecretFilmStrip />
      </div>
    </footer>
  );
}
