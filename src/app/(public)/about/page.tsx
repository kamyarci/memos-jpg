import Image from "next/image";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "⋆｡°✩ about 𓆝",
};

export default function AboutPage() {
  return (
    <main className="mx-auto w-full max-w-[920px] px-6 pt-24 pb-24 max-[1050px]:pt-16 max-[500px]:px-4 max-[500px]:pt-8 max-[500px]:pb-16">
      <article className="grid grid-cols-[minmax(0,1fr)_280px] items-start gap-x-14 gap-y-5 max-[1050px]:grid-cols-[minmax(0,1fr)_32%] max-[1050px]:gap-x-8 max-[500px]:grid-cols-1 max-[500px]:gap-y-8">
        <h1 className="font-sans text-2xl font-bold tracking-tight">about</h1>

        <figure className="col-start-2 row-span-2 row-start-1 max-[500px]:col-auto max-[500px]:row-auto max-[500px]:mx-auto max-[500px]:w-full max-[500px]:max-w-80">
          <div className="relative aspect-[3/4] overflow-hidden">
            <Image
              src="/images/camera.jpeg"
              alt="Olympus µ[mju:] 35mm film camera"
              fill
              sizes="(max-width: 500px) 320px, (max-width: 1050px) 32vw, 280px"
              className="object-cover"
            />
          </div>

          <figcaption className="mt-3 font-mono text-xs text-muted">
            Olympus µ[mju:] / 35mm
          </figcaption>
        </figure>

        <div className="space-y-6 font-sans text-base leading-relaxed max-[500px]:space-y-4 max-[500px]:text-justify max-[500px]:text-sm max-[500px]:leading-relaxed">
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
