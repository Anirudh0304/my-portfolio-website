import { getImageProps } from "next/image";
import { hero } from "@/lib/content";
import { PHOTO_INK, PHOTO_PAPER } from "@/lib/flight";

export default function Hero() {
  const common = { alt: "", sizes: "100vw", priority: true } as const;
  const {
    props: { srcSet: desktopSet },
  } = getImageProps({ ...common, src: "/plane/plane.jpg", width: 1280, height: 720, quality: 72 });
  const {
    props: { srcSet: mobileSet, ...img },
  } = getImageProps({ ...common, src: "/plane/plane_mobile.jpg", width: 720, height: 1280, quality: 72 });

  return (
    // The pinned hero lies over Work once it has receded, so it never takes the pointer itself.
    <section
      id="top"
      data-hero
      data-section
      data-tone="blue"
      className="pointer-events-none relative z-10 h-svh"
      aria-label="Introduction"
    >
      <div data-hero-field className="absolute inset-0 overflow-hidden bg-blue" style={{ clipPath: "inset(0% 0% 0% 0%)" }}>
        <picture data-hero-art className="absolute inset-0 block origin-top-right">
          <source media="(min-width: 768px)" srcSet={desktopSet} sizes="100vw" />
          <source srcSet={mobileSet} sizes="100vw" />
          {/* Decorative: the plane and its path are described by the page itself. */}
          <img
            {...img}
            alt=""
            className="h-full w-full object-cover [object-position:50%_100%] md:[object-position:72%_50%]"
          />
          {/* As the art shrinks into the corner, its left edge melts into the paper blue. */}
          <span
            data-hero-fade
            aria-hidden
            className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-blue via-blue/70 to-transparent opacity-0"
          />
          {/* Blank paper, matched to the print. The intro and the plane's loop draw on it. */}
          <span data-intro-paper aria-hidden className="absolute inset-0 opacity-0" style={{ background: PHOTO_PAPER }} />
          <svg data-intro-svg aria-hidden className="absolute inset-0 h-full w-full overflow-visible opacity-0">
            {/* Each dashed path is revealed by a solid twin in a mask, so it can draw itself in. */}
            <defs>
              {["a", "b", "loop"].map((k) => (
                <mask key={k} id={`intro-mask-${k}`} maskUnits="userSpaceOnUse">
                  <path data-intro-mask={k} fill="none" stroke="#fff" />
                </mask>
              ))}
            </defs>
            {["a", "b", "loop"].map((k) => (
              <path key={k} data-intro-path={k} fill="none" stroke={PHOTO_INK} mask={`url(#intro-mask-${k})`} />
            ))}
          </svg>
        </picture>

        <div
          data-hero-copy
          className="relative flex h-full flex-col px-[var(--edge)] pt-[92px] md:pt-[max(104px,12vh)]"
        >
          <h1
            data-hero-name
            className="display text-[18vw] leading-[0.86] tracking-[-0.025em] md:text-[clamp(96px,15vw,200px)]"
          >
            <span data-intro-item className="block">
              {hero.first}
            </span>{" "}
            <span data-intro-item className="block">
              {hero.last}
            </span>
          </h1>
          <p
            data-hero-headline
            data-intro-item
            className="display mt-8 text-[8vw] leading-[1.06] tracking-[-0.015em] md:mt-[clamp(28px,4vh,48px)] md:max-w-[21ch] md:text-[clamp(36px,4.3vw,62px)]"
          >
            {hero.headline}
          </p>
          <p data-intro-item className="mt-4 text-[14px] md:mt-6 md:text-[18px]">
            {hero.role}
          </p>

          <p
            data-intro-late
            className="label absolute bottom-6 left-[var(--edge)] md:bottom-10 md:left-auto md:right-[var(--edge)]"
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

        {/* Click the plane and it loops once. Placed over the printed plane by the flight engine. */}
        <button
          type="button"
          data-plane-hit
          aria-label="Loop the paper plane"
          className="pointer-events-auto absolute top-0 left-0 hidden cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy"
        />
      </div>
    </section>
  );
}
