import Image from "next/image";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "about",
};

export default function AboutPage() {
  return (
    <main className="mx-auto w-full max-w-[920px] px-6 pt-12 pb-24 sm:pt-24">
      <article className="grid items-start gap-8 sm:grid-cols-[minmax(0,1fr)_220px] sm:gap-y-5 lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-x-14">
        <h1 className="font-sans text-2xl font-bold tracking-tight">about</h1>

        <figure className="sm:col-start-2 sm:row-span-2 sm:row-start-1">
          <div className="relative aspect-[3/4] overflow-hidden">
            <Image
              src="/images/camera.jpeg"
              alt="Olympus µ[mju:] 35mm film camera"
              fill
              sizes="(max-width: 639px) 100vw, (max-width: 1023px) 220px, 280px"
              className="object-cover"
            />
          </div>

          <figcaption className="mt-3 font-mono text-xs text-muted">
            Olympus µ[mju:] / 35mm
          </figcaption>
        </figure>

        <div className="space-y-6 font-sans text-base leading-relaxed">
          <p>
            Some of my earliest memories of photography are of watching my dad
            take pictures when I was growing up. Somewhere along the way, taking
            pictures became a passion of my own.
          </p>

          <p>
            Picking up a film camera felt a little like taking a step backwards
            in a world where everything is designed to be faster. Having only 36
            frames to work with changes the way I approach photography. I spend
            more time deciding what to photograph rather than choosing which of
            several pictures to keep.
          </p>

          <p>
            I love that I don&apos;t get to see a photograph the moment I take
            it. Waiting for the film to be developed has become just as
            enjoyable as taking the pictures themselves. By the time I see them,
            I get to experience those moments all over again.
          </p>

          <p>
            I built this little space because I wanted a place where these
            photographs could exist without competing for anyone&apos;s
            attention or getting buried beneath newer posts. Somewhere I could
            revisit them, share them with the people in my life, and present
            them in a way that feels right to me.
          </p>
        </div>
      </article>
    </main>
  );
}
