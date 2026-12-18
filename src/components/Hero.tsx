import { getImageProps } from "next/image";
import { hero, evalsCasePath } from "@/lib/content";
import { PHOTO_INK, PHOTO_PAPER } from "@/lib/flight";

export default function Hero() {
  // The hero art is the LCP image: load it eagerly and at high fetch priority. With art direction
  // (<picture>), Next.js recommends fetchPriority over preload, so only the matching source loads.
  const common = { alt: "", sizes: "100vw", loading: "eager", fetchPriority: "high" } as const;
  const {
    props: { srcSet: desktopSet },
  } = getImageProps({ ...common, src: "/plane/plane.jpg", width: 1280, height: 720, quality: 72 });
  const {
    props: { srcSet: mobileSet, ...img },
  } = getImageProps({ ...common, src: "/plane/plane_mobile.jpg", width: 720, height: 1280, quality: 72 });

  return (
    // The pinned hero lies over Work once it has receded, so only its links take the pointer.
    <section
      id="top"
      data-hero
      data-section
      data-tone="blue"
      className="pointer-events-none relative z-10 md:h-svh"
      aria-label="Introduction"
    >
      <div
        data-hero-field
        className="relative flex min-h-[88svh] flex-col overflow-hidden bg-blue md:absolute md:inset-0 md:block md:min-h-0"
        style={{ clipPath: "inset(0% 0% 0% 0%)" }}
      >
        {/* Desktop: the art fills the field behind the copy. Mobile: it sits below the CTA. */}
        <picture
          data-hero-art
          className="relative order-last block min-h-[235px] flex-1 origin-top-right overflow-hidden md:absolute md:inset-0 md:min-h-0"
        >
          <source media="(min-width: 1100px) and (min-height: 680px) and (min-aspect-ratio: 29/20)" srcSet={desktopSet} sizes="100vw" />
          <source srcSet={mobileSet} sizes="100vw" />
          {/* Decorative: the plane and its path are described by the page itself. */}
          <img
            {...img}
            alt=""
            loading="eager"
            fetchPriority="high"
            className="absolute inset-0 h-full w-full object-cover [object-position:50%_74%] md:[object-position:30%_50%]"
          />
          {/* As the art shrinks into the corner, its left edge melts into the paper blue. */}
          <span
            data-hero-fade
            aria-hidden
            className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-blue via-blue/70 to-transparent opacity-0"
          />
          {/* Blank paper, matched to the print. The intro draws the path on it, after the words. */}
          <span data-intro-paper aria-hidden className="absolute inset-0 opacity-0" style={{ background: PHOTO_PAPER }} />
          <svg data-intro-svg aria-hidden className="absolute inset-0 h-full w-full opacity-0">
            {/* Each dashed path is revealed by a solid twin in a mask, so it can draw itself in. */}
            <defs>
              {["a", "b"].map((k) => (
                <mask key={k} id={`intro-mask-${k}`} maskUnits="userSpaceOnUse">
                  <path data-intro-mask={k} fill="none" stroke="#fff" />
                </mask>
              ))}
            </defs>
            {["a", "b"].map((k) => (
              <path key={k} data-intro-path={k} fill="none" stroke={PHOTO_INK} mask={`url(#intro-mask-${k})`} />
            ))}
          </svg>
          {/* Mobile: the art's top edge fades into the blue above it. */}
          <span aria-hidden className="absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-blue to-transparent md:hidden" />
        </picture>

        <div data-hero-copy className="relative flex flex-col px-[var(--edge)] pt-[80px] md:h-full md:pt-[max(96px,11vh)]">
          <h1
            data-hero-name
            className="display text-[54px] leading-[0.86] tracking-[-0.025em] md:text-[clamp(88px,min(11.5vw,17vh),168px)]"
          >
            <span className="block">{hero.first}</span> <span className="block">{hero.last}</span>
          </h1>
          <p
            data-hero-headline
            data-rise
            className="display mt-5 text-[26px] leading-[1.1] tracking-[-0.015em] md:mt-7 md:max-w-[560px] md:text-[52px] md:leading-[1.04]"
          >
            {hero.headline}
          </p>
          <p data-rise className="mt-3 text-[14px] md:text-[18px]">
            {hero.role}
          </p>

          <div className="pointer-events-auto mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
            <a
              href={evalsCasePath + "#walkthrough"}
              className="flex min-h-12 w-full items-center justify-center bg-navy px-[22px] text-[16px] font-medium text-white transition-colors duration-[160ms] hover:bg-[#1B3A5C] md:inline-flex md:w-auto md:py-4"
            >
              Try the campaign example
            </a>
            <a className="ink-link inline-flex min-h-11 items-center" href="#work">See all work ↓</a>
          </div>

          <p
            data-intro-late
            className="label absolute right-[var(--edge)] bottom-10 hidden md:block"
          >
            Follow the flight path
          </p>
        </div>

        {/* The dashed path from the art to the rail. Drawn in as the blue recedes. */}
        <svg data-hero-svg className="pointer-events-none absolute inset-0 hidden h-full w-full md:block" aria-hidden>
          <defs>
            <mask id="hero-path-mask" maskUnits="userSpaceOnUse">
              <path data-hero-mask fill="none" stroke="#fff" strokeWidth="6" />
            </mask>
          </defs>
          <path
            data-hero-path
            fill="none"
            stroke="var(--navy)"
            strokeWidth="2"
            strokeDasharray="8 8"
            mask="url(#hero-path-mask)"
          />
        </svg>
      </div>
    </section>
  );
}
