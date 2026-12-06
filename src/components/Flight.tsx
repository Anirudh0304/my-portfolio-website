"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import Lenis from "lenis";
import { ART, INTRO, LOOP, LOOP_EVENT, PLANE_HEADING, stopAngle } from "@/lib/flight";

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
        const hit = hero.querySelector<HTMLButtonElement>("[data-plane-hit]")!;
        const header = document.querySelector<HTMLElement>("header")!;
        const stage = document.querySelector<HTMLElement>("[data-loop-stage]");
        const contact = document.getElementById("contact")!;
        const contactPath = contact.querySelector<SVGPathElement>("[data-contact-path]")!;
        const email = contact.querySelector<HTMLElement>("a[href^='mailto:']")!;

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
          lenis.scrollTo(y, { lock: true });
          history.replaceState(null, "", `#${id}`);
          window.dispatchEvent(new CustomEvent("nav:go", { detail: id }));
        };
        document.addEventListener("click", onClick);

        // Section headings reveal with a scrubbed mask, bottom to top.
        gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((h) => {
          if (!h.offsetParent) return;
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
                },
              },
            })
            .fromTo(field, { clipPath: "inset(0% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 100% 0%)", ease: "none" }, 0)
            .to(art, { scale: 0.55, ease: "none" }, 0)
            .fromTo(artFade, { opacity: 0 }, { opacity: 1, ease: "none", duration: 0.4 }, 0)
            .to(copy, { y: () => -0.78 * innerHeight, ease: "none" }, 0)
            .to(name, { opacity: 0, ease: "none", duration: 0.3 }, 0.15);
        }

        // How I work is pinned for about 250vh on desktop.
        const loopST =
          desktop && stage
            ? ScrollTrigger.create({ trigger: stage, start: "top top", end: "+=250%", pin: true })
            : null;

        // ---------- Geometry, measured on every refresh ----------
        const BASE = 160; // the plane element's box, in px
        const size = desktop ? 100 / BASE : 36 / BASE; // on the rail: about 140px tip to tail, 48px on mobile
        const circle = desktop ? 92 / BASE : size;
        const spec = desktop ? INTRO.desktop : INTRO.mobile;
        let R = 0; // the rail
        let X = 0; // where the plane rides, just left of the rail so the stops stay visible
        let G = 0;
        let heroRaw: RawPath;
        let heroStart = { x: 0, y: 0, scale: 1 };
        let toArt = (x: number, y: number): [number, number] => [x, y];
        let artK = 1;
        const loop = { L0: 0, L1: 0, s: 1, ox: 0, oy: 0, stubB: 0, exitY: 0, pieces: [] as RawPath[] };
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

          // Hero: map the printed art (cover box) onto the screen. The cut-out sits over its plane.
          const fw = field.offsetWidth || vw;
          const fh = field.offsetHeight || vh;
          artK = Math.max(fw / spec.w, fh / spec.h);
          const ax = (fw - spec.w * artK) * spec.posX;
          const ay = (fh - spec.h * artK) * spec.posY;
          toArt = (x, y) => [ax + x * artK, ay + y * artK];
          const [px, py] = toArt(spec.plane.cx, spec.plane.cy);
          heroStart = { x: px, y: py, scale: (spec.plane.w * artK) / BASE };
          heroRaw = raw(
            `M ${px} ${py} C ${px + 170} ${py + 170} ${px - 40} ${vh * 0.8} ${vw * 0.45} ${vh * 0.64} C ${vw * 0.26} ${vh * 0.54} ${X} ${G - 240} ${X} ${G}`,
          );
          if (desktop) drawHeroPath();

          // The intro's ink, traced from the print, in screen pixels.
          const stroke = 5.5 * artK;
          for (const k of ["a", "b"] as const) {
            const d = mapPath(spec[k], toArt);
            ink(k).setAttribute("d", d);
            inkMask(k).setAttribute("d", d);
          }
          for (const k of ["a", "b", "loop"]) {
            ink(k).setAttribute("stroke-width", String(stroke));
            ink(k).setAttribute("stroke-dasharray", `${14 * artK} ${10 * artK}`);
            inkMask(k).setAttribute("stroke-width", String(stroke * 3));
          }
          // The click target covers the printed plane's body.
          const hs = spec.plane.w * artK * 0.6;
          Object.assign(hit.style, { display: "block", width: `${hs}px`, height: `${hs}px`, transform: `translate(${px - hs / 2}px, ${py - hs / 2}px)` });

          // How I work: map the artboard onto the pinned viewport.
          if (loopST && stage) {
            const s = Math.min(vw / LOOP.W, vh / LOOP.H);
            const ox = (vw - LOOP.W * s) / 2;
            const oy = (vh - LOOP.H * s) / 2;
            stage.style.setProperty("--s", String(s));
            stage.style.setProperty("--oy", `${oy}px`);
            const m = (x: number, y: number) => [ox + x * s, oy + y * s] as const;
            const [cx, cy] = m(LOOP.cx, LOOP.cy);
            const rr = LOOP.r * s;
            const P = (deg: number) => [cx + rr * Math.cos(rad(deg)), cy + rr * Math.sin(rad(deg))] as const;
            const stubB = oy + LOOP.stubTop * s;
            const exitY = oy + LOOP.stubBottom * s;
            const pieces: RawPath[] = [];
            const [dx, dy] = P(stopAngle(0));
            pieces.push(raw(`M ${X} ${stubB} C ${X} ${stubB + 70 * s} ${dx - 170 * s} ${dy} ${dx} ${dy}`));
            for (let i = 0; i < 4; i++) {
              const [x1, y1] = P(stopAngle(i));
              const [x2, y2] = P(stopAngle(i + 1));
              pieces.push(raw(`M ${x1} ${y1} A ${rr} ${rr} 0 0 1 ${x2} ${y2}`));
            }
            const [shx, shy] = P(stopAngle(4));
            pieces.push(
              raw(
                `M ${shx} ${shy} C ${shx + 30 * s} ${shy - 95 * s} ${X + 10 * s} ${shy - 120 * s} ${X} ${shy - 10 * s} L ${X} ${exitY}`,
              ),
            );
            Object.assign(loop, { L0: loopST.start, L1: loopST.end, s, ox, oy, stubB, exitY, pieces });
          }

          // Journey stops (dot centres, page coordinates). On mobile the rail hugs the edge, so the
          // plane parks just above each dot instead of beside it.
          const lift = desktop ? 0 : 34;
          journeyEls = gsap.utils.toArray<HTMLElement>("[data-jstop]");
          journeyStops = journeyEls.map((li) => {
            const r = li.querySelector("[data-jdot]")!.getBoundingClientRect();
            return r.top + window.scrollY + r.height / 2 - lift;
          });
          listStops = desktop
            ? []
            : gsap.utils.toArray<HTMLElement>(".loop-flow [data-stop]").map((li) => pageY(li) + 17 - lift);

          // Contact: the path leaves the rail, rings the email, and runs in to land beside it.
          const cRect = contact.getBoundingClientRect();
          const eRect = email.getBoundingClientRect();
          const w = cRect.width;
          const et = eRect.top - cRect.top;
          const eb = eRect.bottom - cRect.top;
          const el = eRect.left - cRect.left;
          const er = eRect.right - cRect.left;
          const cY = et - (desktop ? 40 : 28);
          const xl = desktop ? Math.max(R + 40, el - 45) : R + 6;
          const xr = desktop ? Math.min(w - 200, er + 0.36 * w) : w - 14;
          const yt = cY - (desktop ? 5 : 4);
          const yb = eb + (desktop ? 167 : 80);
          const cx = (xl + xr) / 2;
          const rx = (xr - xl) / 2;
          const yc = (yt + yb) / 2;
          const ry = (yb - yt) / 2;
          const xland = xr - (desktop ? 140 : 60);
          const yland = eb - (desktop ? 13 : 10);
          const turn = desktop ? 60 : 28;
          const local = [
            `M ${R} 0 L ${R} ${cY - 30} Q ${R} ${cY + 15} ${R + turn} ${cY + 17}`,
            `C ${R + (desktop ? 200 : 90)} ${cY + 19} ${cx - 0.45 * rx} ${yt} ${cx} ${yt}`,
            `C ${cx + 0.55 * rx} ${yt} ${xr} ${yc - 0.55 * ry} ${xr} ${yc}`,
            `C ${xr} ${yc + 0.55 * ry} ${cx + 0.55 * rx} ${yb} ${cx} ${yb}`,
            `C ${cx - 0.55 * rx} ${yb} ${xl} ${yc + 0.55 * ry} ${xl} ${yc}`,
            // Desktop: back in over the email to where the plane lands. Mobile has no landing,
            // so the ring closes just short of the email.
            desktop
              ? `C ${xl} ${yc - 0.4 * ry} ${el - 25} ${et + 32} ${el + 12} ${et + 20} C ${el + 0.25 * w} ${et - 28} ${xland - 0.18 * w} ${et - 12} ${xland} ${yland}`
              : `C ${xl} ${yc - 0.45 * ry} ${xl + 20} ${et + 6} ${el + 40} ${et - 8}`,
          ].join(" ");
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

          // How I work (desktop): ride the stub, fly the circle, rejoin the rail.
          if (loopST) {
            if (scroll < loop.L0) {
              p.y = Math.min(G, loop.L0 - scroll + loop.stubB);
              if (lastStop !== 0) {
                lastStop = 0;
                window.dispatchEvent(new CustomEvent(LOOP_EVENT, { detail: 0 }));
              }
            } else if (scroll <= loop.L1) {
              const t = (scroll - loop.L0) / (loop.L1 - loop.L0);
              const bounds = [0, 0.1, 0.275, 0.45, 0.625, 0.8, 1];
              let i = 0;
              while (i < 5 && t > bounds[i + 1]) i++;
              const pt = on(loop.pieces[i], (t - bounds[i]) / (bounds[i + 1] - bounds[i]));
              p.x = pt.x;
              p.y = pt.y;
              p.angle = pt.angle;
              p.scale = t < 0.85 ? lerp(size, circle, smooth(0, 0.1, t)) : lerp(circle, size, smooth(0.85, 1, t));
              // Piece 0 flies to Discover; piece n (1 to 4) leaves stop n - 1; piece 5 leaves Ship.
              const stop = Math.max(0, i - 1);
              if (stop !== lastStop) {
                lastStop = stop;
                window.dispatchEvent(new CustomEvent(LOOP_EVENT, { detail: stop }));
              }
              return p;
            } else {
              p.y = Math.max(G, loop.exitY - (scroll - loop.L1));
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

        // While the intro or the click loop is flying, they own the plane.
        let owned = false;
        const render = () => {
          hit.style.pointerEvents = window.scrollY < 24 && !owned ? "auto" : "none";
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

        // ---------- Intro: the path draws in, the plane lands, the words rise ----------
        let intro: gsap.core.Timeline | null = null;
        let skippedAt = 0;
        const items = hero.querySelectorAll<HTMLElement>("[data-intro-item]");
        const late = [...hero.querySelectorAll<HTMLElement>("[data-intro-late]"), header];
        const stopSkips = () => {
          window.removeEventListener("pointerdown", skip, true);
          window.removeEventListener("keydown", skip, true);
          window.removeEventListener("wheel", skip, true);
          window.removeEventListener("touchstart", skip, true);
          window.removeEventListener("scroll", skip);
        };
        function skip() {
          if (!intro) return;
          skippedAt = performance.now();
          intro.progress(1);
        }
        const finishIntro = () => {
          stopSkips();
          intro = null;
          owned = false;
          try {
            sessionStorage.setItem("ka-intro", "1");
          } catch {}
          gsap.set([...items, ...late], { clearProps: "opacity,transform,visibility" });
          gsap.set([introPaper, introSvg], { opacity: 0 });
          lenis.start();
          ScrollTrigger.refresh();
        };

        const startIntro = () => {
          owned = true;
          lenis.stop();
          const rawA = raw(mapPath(spec.a, toArt));
          const st = { draw: 0, fly: 0, b: 0 };
          gsap.set(introPaper, { opacity: 1 });
          gsap.set(introSvg, { opacity: 1 });
          gsap.set(items, { opacity: 0, y: 28 });
          gsap.set(late, { opacity: 0 });
          root.classList.remove("intro");
          drawn("a", 0);
          drawn("b", 0);
          drawn("loop", 0);
          apply({ ...flyPose(rawA, 0, heroStart.scale * 0.55), alpha: 0 });

          intro = gsap
            .timeline({ onComplete: finishIntro })
            .to(st, { draw: 1, duration: 0.75, ease: "power1.inOut", onUpdate: () => drawn("a", st.draw) }, 0)
            .to(
              st,
              {
                fly: 1,
                duration: 0.85,
                ease: "power2.inOut",
                onUpdate: () =>
                  apply(flyPose(rawA, st.fly, heroStart.scale * lerp(0.55, 1, st.fly), smooth(0, 0.12, st.fly))),
              },
              0.2,
            )
            .to(st, { b: 1, duration: 0.4, ease: "power1.inOut", onUpdate: () => drawn("b", st.b) }, 0.55)
            // Landed: the photograph takes over from the paper, the ink and the cut-out.
            .to([introPaper, introSvg], { opacity: 0, duration: 0.25, ease: "none" }, 1.02)
            .to(plane, { opacity: 0, duration: 0.25, ease: "none" }, 1.02)
            .to(items, { opacity: 1, y: 0, duration: 0.5, ease: "power3.out", stagger: 0.08 }, 1.0)
            .to(late, { opacity: 1, duration: 0.35, ease: "power1.out" }, 1.3);

          window.addEventListener("pointerdown", skip, true);
          window.addEventListener("keydown", skip, true);
          window.addEventListener("wheel", skip, true);
          window.addEventListener("touchstart", skip, true);
          window.addEventListener("scroll", skip);
        };

        // ---------- Click the plane: one quick loop, then home ----------
        let looping: gsap.core.Timeline | null = null;
        const onPlane = () => {
          if (looping || intro || owned || window.scrollY > 24) return;
          if (performance.now() - skippedAt < 400) return; // the click that skipped the intro
          owned = true;
          // A loop in the plane's own frame (+x is its heading), turned to its 45 degree heading.
          const L = spec.plane.w * artK * (desktop ? 0.55 : 0.4);
          const flip = desktop ? -1 : 1; // desktop curls up and over; mobile curls down, inside the screen
          const c = Math.cos(rad(PLANE_HEADING));
          const s = Math.sin(rad(PLANE_HEADING));
          const local = `M 0 0 C 0.9 ${0.05 * flip} 1.05 ${0.75 * flip} 0.45 ${0.85 * flip} C -0.15 ${0.95 * flip} -0.4 0 0 0`;
          const d = mapPath(local, (x, y) => [heroStart.x + (x * c - y * s) * L, heroStart.y + (x * s + y * c) * L]);
          ink("loop").setAttribute("d", d);
          inkMask("loop").setAttribute("d", d);
          const rawL = raw(d);
          const st = { q: 0, draw: 0 };
          drawn("a", 1);
          drawn("b", 1);
          drawn("loop", 0);
          gsap.set(ink("loop"), { opacity: 1 });
          apply(flyPose(rawL, 0, heroStart.scale));
          looping = gsap
            .timeline({
              onComplete: () => {
                looping = null;
                owned = false;
                render();
              },
            })
            .to([introPaper, introSvg], { opacity: 1, duration: 0.15, ease: "none" }, 0)
            .to(st, { draw: 1, duration: 0.45, ease: "power1.out", onUpdate: () => drawn("loop", st.draw) }, 0.05)
            .to(
              st,
              {
                q: 1,
                duration: 1.0,
                ease: "power1.inOut",
                onUpdate: () => apply(flyPose(rawL, st.q, heroStart.scale * (1 - 0.45 * Math.sin(Math.PI * st.q)))),
              },
              0.12,
            )
            .to(ink("loop"), { opacity: 0, duration: 0.25, ease: "none" }, 0.95)
            .to([introPaper, introSvg], { opacity: 0, duration: 0.22, ease: "none" }, 1.1)
            .to(plane, { opacity: 0, duration: 0.22, ease: "none" }, 1.1);
        };
        hit.addEventListener("click", onPlane);

        ScrollTrigger.refresh();
        if (root.classList.contains("intro")) {
          if (window.scrollY < 4) startIntro();
          else root.classList.remove("intro");
        }
        document.fonts?.ready.then(() => !owned && ScrollTrigger.refresh());

        return () => {
          wobble.kill();
          intro?.progress(1);
          looping?.progress(1);
          stopSkips();
          hit.removeEventListener("click", onPlane);
          hit.style.display = "";
          ScrollTrigger.removeEventListener("refresh", onRefresh);
          window.removeEventListener("scroll", render);
          document.removeEventListener("click", onClick);
          gsap.ticker.remove(raf);
          lenis.destroy();
          delete (window as unknown as { __lenis?: Lenis }).__lenis;
          journeyEls.forEach((el) => el.removeAttribute("data-active"));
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
        <Image src="/plane/plane_cut.png" alt="" fill sizes="(min-width: 768px) 560px, 240px" className="plane-blue object-contain" />
        <div ref={paperRef} className="absolute inset-0 opacity-0">
          <Image src="/plane/plane_cut.png" alt="" fill sizes="(min-width: 768px) 560px, 240px" className="plane-paper object-contain" />
        </div>
      </div>
    </div>
  );
}
