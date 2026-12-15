export function Footer() {
  return (
    <footer className="mt-6">
      <div className="flex items-center justify-between px-6 py-4">
        <span className="font-sans text-lg font-bold tracking-tight">
          memos.jpg
        </span>

        <a href="#top" className="font-mono text-xs hover:opacity-50">
          back to top ↑
        </a>
      </div>

      <div className="relative overflow-hidden bg-[#181818] px-6 py-9 text-paper">
        {/* Upper perforations */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-2 flex justify-center gap-4 overflow-hidden opacity-65"
        >
          {Array.from({ length: 100 }, (_, index) => (
            <span
              key={index}
              className="h-3 w-6 shrink-0 rounded-[3px] bg-paper"
            />
          ))}
        </div>

        {/* Editorial composition */}
        <div className="@container mx-auto flex w-full max-w-[560px] flex-col">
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

        {/* Lower perforations */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-2 flex justify-center gap-4 overflow-hidden opacity-65"
        >
          {Array.from({ length: 100 }, (_, index) => (
            <span
              key={index}
              className="h-3 w-6 shrink-0 rounded-[3px] bg-paper"
            />
          ))}
        </div>
      </div>
    </footer>
  );
}
