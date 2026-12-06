import type { Metadata, Viewport } from "next";
import { Instrument_Serif, IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

const serif = Instrument_Serif({
  subsets: ["latin"],
  variable: "--font-instrument",
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});
const sans = IBM_Plex_Sans({
  subsets: ["latin"],
  variable: "--font-plex-sans",
  weight: ["400", "500"],
  display: "swap",
});
const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  variable: "--font-plex-mono",
  weight: ["400"],
  display: "swap",
});

// Runs before paint, from <head>.
// 1. Netlify inserts an HTML comment (and line breaks) into <head> for browsers. React did not render them, so
//    hydration failed (#418) and re-rendered the page. Comments and text here are removed before React
//    starts; React's own markers never live in <head>.
// 2. Marks JS, and blanks the hero art (never the text) for the path draw-in when it will play:
//    once per session, from the top of the page, never with reduced motion. A timer releases it.
const INTRO_GATE = `(function(){var d=document.documentElement,h=document.head,n=h.firstChild;while(n){var x=n.nextSibling;if(n.nodeType===8||n.nodeType===3)h.removeChild(n);n=x}d.classList.add('js');try{if(sessionStorage.getItem('ka-intro')||location.hash||matchMedia('(prefers-reduced-motion: reduce)').matches)return;d.classList.add('intro');window.__kaIntro=1;setTimeout(function(){window.__kaIntro=0;d.classList.remove('intro')},4000)}catch(e){}})()`;

const SITE = "https://kondurianirudh.netlify.app";
const TITLE = "Konduri Anirudh, AI Product Manager";
const SHORT = "AI Product Manager building agents that run ad campaigns and handle voice calls.";
const OG = {
  url: "/opengraph-image.png",
  width: 1200,
  height: 627,
  alt: "Konduri Anirudh, AI Product Manager. A folded paper plane on blue paper.",
};

// The favicon (app/icon.svg) and apple-touch-icon (app/apple-icon.png) come from Next's file
// conventions, which emit their own link tags.
export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: TITLE,
  description: `${SHORT} Associate Product Manager at Revspot.ai, Bengaluru.`,
  alternates: { canonical: "/" },
  openGraph: { type: "profile", url: "/", siteName: "Konduri Anirudh", title: TITLE, description: SHORT, images: [OG] },
  twitter: { card: "summary_large_image", title: TITLE, description: SHORT, images: [OG.url] },
};

const PERSON = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Konduri Anirudh",
  jobTitle: "Associate Product Manager",
  worksFor: { "@type": "Organization", name: "Revspot.ai" },
  address: { "@type": "PostalAddress", addressLocality: "Bengaluru" },
  url: SITE,
  sameAs: ["https://www.linkedin.com/in/konduri-anirudh/", "https://github.com/Anirudh0304"],
});

export const viewport: Viewport = { themeColor: "#D9E6EF" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        {/* Marks JS as available before paint, so the pinned layouts never flash in without it. */}
        <script dangerouslySetInnerHTML={{ __html: INTRO_GATE }} />
      </head>
      <body>
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: PERSON }} />
      </body>
    </html>
  );
}
