"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import Lenis from "lenis";
import { ART, HERO_COVER_EVENT, INTRO, LOOP, LOOP_EVENT, LOOP_VB, PLANE_HEADING, stopAngle } from "@/lib/flight";

gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);

type RawPath = ReturnType<typeof MotionPathPlugin.getRawPath>;
type Pose = { x: number; y: number; angle: number; scale: number; paper: number; alpha: number };

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const rad = (d: number) => (d * Math.PI) / 180;
/** Shortest turn from angle a to angle b, in degrees. */
const turnTo = (a: number, b: number, t: number) => a + ((((b - a) % 360) + 540) % 360 - 180) * t;

function raw(d: string): RawPath {
  const r = MotionPathPlugin.getRawPath(d);
  MotionPathPlugin.cacheRawPathMeasurements(r);
  return r;
}
function on(r: RawPath, p: number) {
  return MotionPathPlugin.getPositionOnPath(r, clamp(p), true) as { x: number; y: number; angle: number };
}
type Pt = { x: number; y: number };
/** Point and heading (degrees) on a cubic Bezier at t. */
function cubic(a: Pt, b: Pt, c: Pt, d: Pt, t: number) {
  const u = 1 - t;
  const x = u * u * u * a.x + 3 * u * u * t * b.x + 3 * u * t * t * c.x + t * t * t * d.x;
  const y = u * u * u * a.y + 3 * u * u * t * b.y + 3 * u * t * t * c.y + t * t * t * d.y;
  const dx = 3 * u * u * (b.x - a.x) + 6 * u * t * (c.x - b.x) + 3 * t * t * (d.x - c.x);
  const dy = 3 * u * u * (b.y - a.y) + 6 * u * t * (c.y - b.y) + 3 * t * t * (d.y - c.y);
  return { x, y, angle: (Math.atan2(dy, dx) * 180) / Math.PI };
}
const pageY = (el: Element) => el.getBoundingClientRect().top + window.scrollY;
/** Rewrites every "x y" pair in a path string. */
const mapPath = (d: string, f: (x: number, y: number) => [number, number]) =>
  d.replace(/(-?\d+\.?\d*) (-?\d+\.?\d*)/g, (_, x, y) => {
    const [X, Y] = f(+x, +y);
    return `${X.toFixed(1)} ${Y.toFixed(1)}`;
  });

/**
 * Parks the plane on whichever stop sits nearest the rail's glide line, and glides between
 * stops over a short window. Virtual stops at both ends hand the plane back to the glide line.
 */
function parked(stops: number[], scroll: number, G: number, w = 70) {
  if (!stops.length) return { y: G, index: -1 };
  const gap = stops.length > 1 ? (stops[stops.length - 1] - stops[0]) / (stops.length - 1) : 200;
  const v = stops.map((s) => s - scroll); // viewport y of each stop
  const pts = [{ v: v[0] - gap, y: G }, ...v.map((vv) => ({ v: vv, y: vv })), { v: v[v.length - 1] + gap, y: G }];
  let i = 0;
  while (i < pts.length - 1 && (pts[i].v + pts[i + 1].v) / 2 <= G + w) i++;
  if (i === 0) return { y: G, index: -1 };
  const a = pts[i - 1];
  const b = pts[i];
  const d = G - (a.v + b.v) / 2;
  const t = smooth(-w, w, d);
  const index = t < 0.5 ? i - 2 : i - 1;
  return { y: lerp(a.y, b.y, t), index: index >= 0 && index < stops.length ? index : -1 };
}

export default function Flight() {
  const planeRef = useRef<HTMLDivElement>(null);
  const bankRef = useRef<HTMLDivElement>(null);
  const paperRef = useRef<HTMLDivElement>(null);

  // Restore the gate's classes before paint, in case a client re-render of <html> dropped them.
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.add("js");
    if ((window as { __kaIntro?: number }).__kaIntro) root.classList.add("intro");
  }, []);

  useEffect(() => {
    const plane = planeRef.current!;
    const bank = bankRef.current!;
    const paperImg = paperRef.current!;
    const root = document.documentElement;
    const mm = gsap.matchMedia();

    mm.add(
      {
        desktop: "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
        mobile: "(max-width: 767px) and (prefers-reduced-motion: no-preference)",
        reduce: "(prefers-reduced-motion: reduce)",
      },
      (ctx) => {
        const { desktop, reduce } = ctx.conditions as { desktop: boolean; mobile: boolean; reduce: boolean };
        if (reduce) {
          // The plane stays put in the hero art; nothing moves, and the intro never plays.
          root.classList.remove("intro");
          gsap.set(plane, { autoAlpha: 0 });
          return;
        }

        // Smooth scroll, kept in step with ScrollTrigger.
        const lenis = new Lenis({ autoRaf: false });
        (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
        lenis.on("scroll", ScrollTrigger.update);
        const raf = (t: number) => lenis.raf(t * 1000);
        gsap.ticker.add(raf);
        gsap.ticker.lagSmoothing(0);

        const hero = document.querySelector<HTMLElement>("[data-hero]")!;
        const field = hero.querySelector<HTMLElement>("[data-hero-field]")!;
        const art = hero.querySelector<HTMLElement>("[data-hero-art]")!;
        const artFade = hero.querySelector<HTMLElement>("[data-hero-fade]")!;
        const copy = hero.querySelector<HTMLElement>("[data-hero-copy]")!;
        const name = hero.querySelector<HTMLElement>("[data-hero-name]")!;
        const heroPath = hero.querySelector<SVGPathElement>("[data-hero-path]")!;
        const heroMask = hero.querySelector<SVGPathElement>("[data-hero-mask]")!;
        const introPaper = hero.querySelector<HTMLElement>("[data-intro-paper]")!;
        const introSvg = hero.querySelector<SVGSVGElement>("[data-intro-svg]")!;
        const ink = (k: string) => hero.querySelector<SVGPathElement>(`[data-intro-path="${k}"]`)!;
        const inkMask = (k: string) => hero.querySelector<SVGPathElement>(`[data-intro-mask="${k}"]`)!;
        const circleSvg = document.querySelector<SVGSVGElement>("[data-loop-circle]");
        const loopHeading = document.querySelector<HTMLElement>("[data-loop-heading]");
        const loopFlow = document.querySelector<HTMLElement>(".loop-flow");
        const contact = document.getElementById("contact")!;
        const contactPath = contact.querySelector<SVGPathElement>("[data-contact-path]")!;
        const email = contact.querySelector<HTMLElement>("a[href^='mailto:']")!;
        const copyBtn = contact.querySelector<HTMLElement>("[data-copy-email]");
        const contactLinks = contact.querySelector<HTMLElement>("[data-contact-links]");

        // In-page links glide with Lenis and land exactly on the section's top edge.
        // Viewer links (#work/...) are handled by Work.
        const onClick = (e: MouseEvent) => {
          const a = (e.target as Element).closest?.("a[href^='#']") as HTMLAnchorElement | null;
          if (!a || e.defaultPrevented) return;
          const id = a.getAttribute("href")!.slice(1);
          const el = id === "top" ? document.body : document.getElementById(id);
          if (!el) return;
          e.preventDefault();
          const y = id === "top" ? 0 : Math.ceil(pageY(el));
          lenis.scrollTo(y, { lock: true, force: true });
          history.replaceState(null, "", `#${id}`);
          window.dispatchEvent(new CustomEvent("nav:go", { detail: id }));
        };
        document.addEventListener("click", onClick);

        // Section headings reveal with a scrubbed mask, bottom to top. Where the browser has
        // scroll-driven animations, CSS runs it off the main thread (globals.css, [data-reveal]);
        // this is the fallback for the rest.
        const cssReveal = CSS.supports("(animation-timeline: view()) and (animation-range: entry)");
        gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((h) => {
          if (cssReveal || !h.offsetParent) return;
          gsap.fromTo(
            h,
            { clipPath: "inset(100% -6% -25% -6%)" },
            {
              clipPath: "inset(-25% -6% -25% -6%)",
              ease: "none",
              scrollTrigger: { trigger: h, start: "top 96%", end: "top 62%", scrub: true },
            },
          );
        });

        // ---------- Hero: the blue recedes, the path unwinds into the rail ----------
        let heroP = 0;
        let vw = innerWidth;
        let vh = innerHeight;
        const drawHeroPath = () => {
          const k = Math.max(vw / ART.w, vh / ART.h);
          const ax = (vw - ART.w * k) * ART.posX;
          const ay = (vh - ART.h * k) * ART.posY;
          const a = 1 - 0.45 * heroP; // art scale about the top-right corner
          const tx = vw + (ax + ART.tail.x * k - vw) * a;
          const ty = (ay + ART.tail.y * k) * a;
          const R = 0.08 * vw;
          const bb = (1 - heroP) * vh; // the blue's bottom edge
          const y = Math.min(bb - 12, ty + 40);
          const sy = Math.min(ty, y - 30);
          const d = `M ${tx} ${sy} C ${tx - 140} ${sy + 40} ${Math.min(tx - 260, vw * 0.55)} ${y} ${Math.min(tx - 420, vw * 0.4)} ${y} L ${R + 40} ${y} Q ${R} ${y} ${R} ${y + 40} L ${R} ${vh + 40}`;
          heroPath.setAttribute("d", d);
          heroMask.setAttribute("d", d);
          const len = heroPath.getTotalLength();
          heroMask.setAttribute("stroke-dasharray", `${len} ${len}`);
          heroMask.setAttribute("stroke-dashoffset", String(len * (1 - smooth(0.04, 0.6, heroP))));
        };

        // While pinned, the blue field's bottom edge sits at (1 - progress) of the viewport. The
        // header turns solid once that edge passes under it; tell it without a layout read.
        let headerH = 80;
        let covering: boolean | null = null;
        const reportCover = (next: boolean | null = (1 - heroP) * vh >= headerH) => {
          if (next === covering) return;
          covering = next;
          if (next === null) delete field.dataset.covers;
          else field.dataset.covers = String(next);
          window.dispatchEvent(new CustomEvent(HERO_COVER_EVENT, { detail: next }));
        };

        if (desktop) {
          gsap
            .timeline({
              scrollTrigger: {
                trigger: hero,
                start: "top top",
                end: "+=100%",
                scrub: true,
                pin: true,
                pinSpacing: false,
                onUpdate: (self) => {
                  heroP = self.progress;
                  drawHeroPath();
                  reportCover();
                },
              },
            })
            .fromTo(field, { clipPath: "inset(0% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 100% 0%)", ease: "none" }, 0)
            .to(art, { scale: 0.55, ease: "none" }, 0)
            .fromTo(artFade, { opacity: 0 }, { opacity: 1, ease: "none", duration: 0.4 }, 0)
            .to(copy, { y: () => -0.78 * innerHeight, ease: "none" }, 0)
            .to(name, { opacity: 0, ease: "none", duration: 0.3 }, 0.15);
        }

        // How I work (wide screens): the page never stops scrolling. Each stage block sets the active
        // stop as it crosses the middle of the screen.
        const blockEls = gsap.utils.toArray<HTMLElement>("[data-loop-block]");
        if (desktop) {
          blockEls.forEach((el, i) =>
            ScrollTrigger.create({
              trigger: el,
              start: "top 55%",
              end: "bottom 45%",
              onToggle: (self) => self.isActive && window.dispatchEvent(new CustomEvent(LOOP_EVENT, { detail: i })),
            }),
          );
        }

        // ---------- Geometry, measured on every refresh ----------
        const BASE = 160; // the plane element's box, in px
        const size = desktop ? 120 / BASE : 36 / BASE; // on the rail: a 96px plane on desktop, 48px on mobile
        const circle = desktop ? 92 / BASE : size;
        const spec = desktop ? INTRO.desktop : INTRO.mobile;
        let R = 0; // the rail
        let X = 0; // where the plane rides, just left of the rail so the stops stay visible
        let G = 0;
        let heroRaw: RawPath;
        let heroStart = { x: 0, y: 0, scale: 1 };
        // Art pixels to screen (page top) and to the picture's own box (where the ink is drawn).
        let toArt = (x: number, y: number): [number, number] => [x, y];
        let toLocal = (x: number, y: number): [number, number] => [x, y];
        let headingBottom = 0;
        let blockMid: number[] = []; // page y of each stage block's middle, when the circle shows
        let journeyStops: number[] = [];
        let journeyEls: HTMLElement[] = [];
        let listStops: number[] = [];
        const land = { S0: 0, Smax: 0, top: 0, raw: null as RawPath | null };

        const measure = () => {
          vw = innerWidth;
          vh = innerHeight;
          R = desktop ? 0.08 * vw : 20;
          X = desktop ? R - Math.min(70, Math.max(0, R - 40)) : R;
          G = 0.36 * vh;
          headingBottom = loopHeading ? pageY(loopHeading) + loopHeading.offsetHeight : 0;
          headerH = document.querySelector("header")?.offsetHeight ?? headerH;
          if (desktop) reportCover();

          // Hero: map the printed art (cover box) onto the screen. The cut-out sits over its plane.
          const fw = art.offsetWidth || vw;
          const fh = art.offsetHeight || vh;
          const artK = Math.max(fw / spec.w, fh / spec.h);
          const ax = (fw - spec.w * artK) * spec.posX;
          const ay = (fh - spec.h * artK) * spec.posY;
          const ox = art.offsetLeft;
          const oy = art.offsetTop;
          toLocal = (x, y) => [ax + x * artK, ay + y * artK];
          toArt = (x, y) => [ox + ax + x * artK, oy + ay + y * artK];
          const [px, py] = toArt(spec.plane.cx, spec.plane.cy);
          heroStart = { x: px, y: py, scale: (spec.plane.w * artK) / BASE };
          heroRaw = raw(
            `M ${px} ${py} C ${px + 170} ${py + 170} ${px - 40} ${vh * 0.8} ${vw * 0.45} ${vh * 0.64} C ${vw * 0.26} ${vh * 0.54} ${X} ${G - 240} ${X} ${G}`,
          );
          if (desktop) drawHeroPath();

          // The intro's ink, traced from the print, in screen pixels.
          const stroke = 5.5 * artK;
          for (const k of ["a", "b"] as const) {
            const d = mapPath(spec[k], toLocal);
            ink(k).setAttribute("d", d);
            inkMask(k).setAttribute("d", d);
          }
          for (const k of ["a", "b"]) {
            ink(k).setAttribute("stroke-width", String(stroke));
            ink(k).setAttribute("stroke-dasharray", `${14 * artK} ${10 * artK}`);
            inkMask(k).setAttribute("stroke-width", String(stroke * 3));
          }

          // How I work: the sticky circle shows only on wide screens.
          const circleOn = !!circleSvg && circleSvg.getBoundingClientRect().width > 0;
          blockMid = circleOn ? blockEls.map((el) => pageY(el) + el.offsetHeight / 2) : [];

          // Journey stops (dot centres, page coordinates). On mobile the rail hugs the edge, so the
          // plane parks just above each dot instead of beside it.
          const lift = desktop ? 0 : 34;
          journeyEls = gsap.utils.toArray<HTMLElement>("[data-jstop]");
          journeyStops = journeyEls.map((li) => {
            const r = li.querySelector("[data-jdot]")!.getBoundingClientRect();
            return r.top + window.scrollY + r.height / 2 - lift;
          });
          listStops =
            loopFlow && getComputedStyle(loopFlow).display !== "none"
              ? gsap.utils.toArray<HTMLElement>(".loop-flow [data-stop]").map((li) => pageY(li) + 17 - lift)
              : [];

          // Contact. Desktop: the path leaves the rail, rings the email and its Copy button at least
          // 16px clear of both (measured live), and lands to their right. Mobile: a short flourish
          // under the links.
          const cRect = contact.getBoundingClientRect();
          const w = cRect.width;
          let local: string;
          if (desktop) {
            const boxes = [email, copyBtn].filter(Boolean).map((el) => el!.getBoundingClientRect());
            const ul = Math.min(...boxes.map((b) => b.left)) - cRect.left;
            const ur = Math.max(...boxes.map((b) => b.right)) - cRect.left;
            const ut = Math.min(...boxes.map((b) => b.top)) - cRect.top;
            const ub = Math.max(...boxes.map((b) => b.bottom)) - cRect.top;
            const m = 16;
            const A = (ur - ul) / 2 + m; // half-size of the box the ring must clear
            const B = (ub - ut) / 2 + m;
            const cx = (ul + ur) / 2;
            const yc = (ut + ub) / 2;
            // As wide as the space allows (clear of the rail on the left, room to land on the right);
            // then tall enough that the cleared box's corners sit inside the ellipse.
            let rx = Math.min(cx - R - 28, w - cx - 230);
            let ry: number;
            if (rx > A * 1.08) ry = Math.max(B + 26, B / Math.sqrt(1 - (A / rx) ** 2));
            else {
              rx = A * Math.SQRT2;
              ry = B * Math.SQRT2;
            }
            const k = 0.5523; // quarter-ellipse handle
            const qx = rx * k;
            const qy = ry * k;
            const xl = cx - rx;
            // One full lap, then a wider half-lap underneath that carries the plane out to the right,
            // so no stretch of the path runs over another.
            const BY = yc + ry + 34;
            const XR = cx + rx + 30;
            const xland = XR + 96;
            const yland = yc - ry * 0.55;
            local = [
              `M ${R} 0 L ${R} ${yc - 70} C ${R} ${yc - 24} ${xl} ${yc - 44} ${xl} ${yc}`,
              `C ${xl} ${yc + qy} ${cx - qx} ${yc + ry} ${cx} ${yc + ry}`,
              `C ${cx + qx} ${yc + ry} ${cx + rx} ${yc + qy} ${cx + rx} ${yc}`,
              `C ${cx + rx} ${yc - qy} ${cx + qx} ${yc - ry} ${cx} ${yc - ry}`,
              `C ${cx - qx} ${yc - ry} ${xl} ${yc - qy} ${xl} ${yc}`,
              `C ${xl} ${yc + (BY - yc) * k} ${cx - qx * 1.1} ${BY} ${cx} ${BY}`,
              `C ${cx + qx * 1.1} ${BY} ${XR} ${yc + (BY - yc) * k} ${XR} ${yc}`,
              `C ${XR} ${yc - ry * 0.45} ${xland - 60} ${yland} ${xland} ${yland}`,
            ].join(" ");
          } else {
            const lb = (contactLinks ?? email).getBoundingClientRect().bottom - cRect.top;
            const y0 = lb + 16;
            local = [
              `M ${R} 0 L ${R} ${y0}`,
              `C ${R} ${y0 + 26} ${R + 22} ${y0 + 40} ${R + 52} ${y0 + 40}`,
              `C ${R + 84} ${y0 + 40} ${R + 92} ${y0 + 6} ${R + 66} ${y0 + 2}`,
              `C ${R + 40} ${y0 - 2} ${R + 38} ${y0 + 30} ${R + 76} ${y0 + 32}`,
              `L ${R + 190} ${y0 + 32}`,
            ].join(" ");
          }
          contactPath.setAttribute("d", local);
          const top = cRect.top + window.scrollY;
          const Smax = ScrollTrigger.maxScroll(window);
          let S0 = Smax - vh * 0.95;
          if (S0 + G > top) S0 = Math.max(0, top - G);
          // From the plane's spot beside the rail, onto the rail, then the loop (page coordinates).
          const a0 = S0 + G;
          const mid = (a0 + top) / 2;
          const pageLocal = mapPath(local, (x, y) => [x, y + top]).replace(/^M [^L]+L/, "L");
          land.raw = raw(`M ${X} ${a0} L ${X} ${mid} Q ${R} ${mid} ${R} ${top} ${pageLocal}`);
          Object.assign(land, { S0, Smax, top });
        };

        // ---------- The plane's pose for a scroll position ----------
        let lastStop = -1;
        const stages = blockEls.length || 5;
        let lastJourney = -1;
        const poseAt = (scroll: number): Pose => {
          const p: Pose = { x: X, y: G, angle: 90, scale: size, paper: 1, alpha: 1 };

          // Hero (desktop): take off from the art and turn down beside the rail.
          if (desktop && scroll < vh) {
            const t = scroll / vh;
            const pt = on(heroRaw, smooth(0, 0.92, t));
            p.x = pt.x;
            p.y = pt.y;
            p.angle = lerp(PLANE_HEADING, pt.angle, smooth(0, 0.25, t));
            p.scale = lerp(heroStart.scale, size, smooth(0, 0.55, t));
            p.alpha = smooth(0, 0.03, t);
            p.paper = clamp((pt.y - (1 - t) * vh) / 80 + 0.5);
            return p;
          }
          if (!desktop) {
            // Mobile: the art plane stays in the hero; the small plane joins the rail below it.
            p.alpha = smooth(vh * 0.55, vh * 0.85, scroll);
          }

          // How I work (wide screens): hop onto the sticky circle, ride it as the stages scroll past,
          // and hop back to the rail. Stage n's middle at the middle of the screen puts the plane on
          // stop n. The circle's live position is read each frame, since it is sticky.
          if (blockMid.length && circleSvg) {
            const mid = scroll + vh / 2;
            const first = blockMid[0];
            const lastMid = blockMid[blockMid.length - 1];
            const inSpan = vh * 0.7;
            const outSpan = vh * 0.6;
            if (mid > first - inSpan && mid < lastMid + outSpan) {
              const r = circleSvg.getBoundingClientRect();
              const k = r.width / LOOP_VB.w;
              const cx = r.left + (LOOP.cx - LOOP_VB.x) * k;
              const cy = r.top + (LOOP.cy - LOOP_VB.y) * k;
              const rr = LOOP.r * k;
              const at = (deg: number) => ({ x: cx + rr * Math.cos(rad(deg)), y: cy + rr * Math.sin(rad(deg)) });
              const rail = { x: X, y: G };
              let pt: { x: number; y: number; angle: number };
              if (mid < first) {
                const progress = clamp((mid - (first - inSpan)) / inSpan);
                const d = at(stopAngle(0));
                // Stay in the left gutter until the full plane can cross below the heading.
                const underHeading = Math.max(d.y, headingBottom - scroll + BASE * size * Math.SQRT1_2 + 8);
                const turn = 0.45;
                if (progress < turn) {
                  pt = { x: X, y: lerp(G, underHeading, smooth(0, turn, progress)), angle: 90 };
                } else {
                  pt = cubic(
                    { x: X, y: underHeading },
                    { x: X, y: underHeading + 24 },
                    { x: d.x - 150 * k, y: d.y },
                    d,
                    smooth(turn, 1, progress),
                  );
                }
                p.scale = lerp(size, circle, smooth(0, 1, progress));
              } else if (mid <= lastMid) {
                let i = 0;
                while (i < blockMid.length - 2 && mid > blockMid[i + 1]) i++;
                const f = i + clamp((mid - blockMid[i]) / (blockMid[i + 1] - blockMid[i]));
                const deg = stopAngle(0) + 72 * f;
                pt = { ...at(deg), angle: deg + 90 };
                p.scale = circle;
              } else {
                const t = smooth(0, 1, (mid - lastMid) / outSpan);
                const deg = stopAngle(stages - 1);
                const sp = at(deg);
                const h = rad(deg + 90);
                pt = cubic(sp, { x: sp.x + Math.cos(h) * 130 * k, y: sp.y + Math.sin(h) * 130 * k }, { x: X, y: G - 170 }, rail, t);
                p.scale = lerp(circle, size, t);
              }
              p.x = pt.x;
              // Keep the rotated plane (including its shadow) below the heading as the
              // sticky orbit rises into position. The plane can still use the rail gutter.
              const clearance = BASE * p.scale * Math.SQRT1_2 + 8;
              p.y = pt.x > X + 1 ? Math.max(pt.y, headingBottom - scroll + clearance) : pt.y;
              p.angle = pt.angle;
              return p;
            }
          }

          // Mobile How I work list: the plane steps down the stops.
          if (listStops.length) {
            const k = parked(listStops, scroll, G);
            if (k.y !== G) p.y = k.y;
            const stop = k.index >= 0 ? k.index : scroll > listStops[listStops.length - 1] ? 4 : 0;
            if (stop !== lastStop) {
              lastStop = stop;
              window.dispatchEvent(new CustomEvent(LOOP_EVENT, { detail: stop }));
            }
          }

          // Journey: park at the stop nearest the glide line.
          const j = parked(journeyStops, scroll, G);
          if (j.y !== G) p.y = j.y;
          if (j.index !== lastJourney) {
            journeyEls.forEach((el, n) => el.toggleAttribute("data-active", n === j.index));
            lastJourney = j.index;
          }

          // Contact: the blue returns; loop once around the email and land.
          if (desktop && land.raw && scroll >= land.S0) {
            const t = clamp((scroll - land.S0) / (land.Smax - land.S0));
            const pt = on(land.raw, t);
            p.x = pt.x;
            p.y = pt.y - scroll;
            p.angle = turnTo(pt.angle, 62, smooth(0.9, 1, t));
            p.scale = lerp(size, 0.95, smooth(0.55, 1, t));
          }
          // Over the blue, the plain shadow; over paper, the darker filter.
          const overBlue = clamp((scroll + p.y - land.top) / 60 + 0.5);
          p.paper = 1 - overBlue;
          return p;
        };

        const setX = gsap.quickSetter(plane, "x", "px");
        const setY = gsap.quickSetter(plane, "y", "px");
        const setR = gsap.quickSetter(plane, "rotation", "deg");
        const setSX = gsap.quickSetter(plane, "scaleX");
        const setSY = gsap.quickSetter(plane, "scaleY");
        const setA = gsap.quickSetter(plane, "opacity");
        const setP = gsap.quickSetter(paperImg, "opacity");
        const apply = (p: Pose) => {
          setX(p.x);
          setY(p.y);
          setR(p.angle - PLANE_HEADING);
          setSX(p.scale);
          setSY(p.scale);
          setA(p.alpha);
          setP(p.paper);
        };

        // While the intro is flying, it owns the plane.
        let owned = false;
        const render = () => {
          if (!owned) apply(poseAt(window.scrollY));
        };

        // The pinned hero leaves a spacer over Work; it must never take the pointer.
        const freePin = () => {
          const spacer = hero.parentElement;
          if (spacer?.classList.contains("pin-spacer")) spacer.style.pointerEvents = "none";
        };

        const onRefresh = () => {
          freePin();
          measure();
          render();
        };
        ScrollTrigger.addEventListener("refresh", onRefresh);
        lenis.on("scroll", render);
        window.addEventListener("scroll", render, { passive: true });

        // A slight bank wobble, on its own layer so it never fights the path.
        const wobble = gsap.fromTo(bank, { rotation: -2 }, { rotation: 2, duration: 1.6, ease: "sine.inOut", repeat: -1, yoyo: true });

        // ---------- Blank paper, ink and the cut-out plane: shared by the intro and the loop ----------
        const drawn = (k: string, v: number) => {
          const m = inkMask(k);
          const len = m.getTotalLength() || 1;
          m.setAttribute("stroke-dasharray", `${len} ${len}`);
          m.setAttribute("stroke-dashoffset", String(len * (1 - clamp(v))));
        };
        const flyPose = (r: RawPath, q: number, scale: number, alpha = 1): Pose => {
          const pt = on(r, q);
          return { x: pt.x, y: pt.y, angle: turnTo(pt.angle, PLANE_HEADING, smooth(0.82, 1, q)), scale, paper: 0, alpha };
        };

        // ---------- Intro: the words are already there; the path draws in and the plane lands ----------
        let intro: gsap.core.Timeline | null = null;
        const stopSkips = () => {
          window.removeEventListener("pointerdown", skip, true);
          window.removeEventListener("keydown", skip, true);
          window.removeEventListener("wheel", skip, true);
          window.removeEventListener("touchstart", skip, true);
          window.removeEventListener("scroll", skip);
        };
        function skip() {
          intro?.progress(1);
        }
        const finishIntro = () => {
          stopSkips();
          intro = null;
          owned = false;
          try {
            sessionStorage.setItem("ka-intro", "1");
          } catch {}
          gsap.set([introPaper, introSvg], { opacity: 0 });
          render();
        };

        const startIntro = () => {
          owned = true;
          const rawA = raw(mapPath(spec.a, toArt));
          const st = { draw: 0, fly: 0, b: 0 };
          gsap.set([introPaper, introSvg], { opacity: 1 });
          root.classList.remove("intro");
          drawn("a", 0);
          drawn("b", 0);
          apply({ ...flyPose(rawA, 0, heroStart.scale * 0.55), alpha: 0 });

          // 600ms of drawing, after the text is on screen, then the photograph takes over.
          intro = gsap
            .timeline({ onComplete: finishIntro })
            .to(st, { draw: 1, duration: 0.45, ease: "power1.inOut", onUpdate: () => drawn("a", st.draw) }, 0.1)
            .to(
              st,
              {
                fly: 1,
                duration: 0.5,
                ease: "power2.inOut",
                onUpdate: () =>
                  apply(flyPose(rawA, st.fly, heroStart.scale * lerp(0.55, 1, st.fly), smooth(0, 0.12, st.fly))),
              },
              0.15,
            )
            .to(st, { b: 1, duration: 0.3, ease: "power1.inOut", onUpdate: () => drawn("b", st.b) }, 0.35)
            .to([introPaper, introSvg], { opacity: 0, duration: 0.2, ease: "none" }, 0.65)
            .to(plane, { opacity: 0, duration: 0.2, ease: "none" }, 0.65);

          window.addEventListener("pointerdown", skip, true);
          window.addEventListener("keydown", skip, true);
          window.addEventListener("wheel", skip, true);
          window.addEventListener("touchstart", skip, true);
          window.addEventListener("scroll", skip);
        };

        ScrollTrigger.refresh();
        if (root.classList.contains("intro")) {
          if (window.scrollY < 4) startIntro();
          else root.classList.remove("intro");
        }
        document.fonts?.ready.then(() => !owned && ScrollTrigger.refresh());

        return () => {
          wobble.kill();
          intro?.progress(1);
          stopSkips();
          ScrollTrigger.removeEventListener("refresh", onRefresh);
          window.removeEventListener("scroll", render);
          document.removeEventListener("click", onClick);
          gsap.ticker.remove(raf);
          lenis.destroy();
          delete (window as unknown as { __lenis?: Lenis }).__lenis;
          journeyEls.forEach((el) => el.removeAttribute("data-active"));
          reportCover(null);
        };
      },
    );

    return () => mm.revert();
  }, []);

  return (
    <div
      ref={planeRef}
      aria-hidden
      className="pointer-events-none fixed top-0 left-0 z-20 -mt-[80px] -ml-[80px] h-[160px] w-[160px] opacity-0 will-change-transform"
    >
      <div ref={bankRef} className="relative h-full w-full">
        <Image src="/plane/plane_cut.png" alt="" fill sizes="(min-width: 768px) 560px, 160px" className="plane-blue object-contain" />
        <div ref={paperRef} className="absolute inset-0 opacity-0">
          <Image src="/plane/plane_cut.png" alt="" fill sizes="(min-width: 768px) 560px, 160px" className="plane-paper object-contain" />
        </div>
      </div>
    </div>
  );
}
