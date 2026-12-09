import type { Metadata, Viewport } from "next";
import { Instrument_Serif, IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google";
import { authorName, homeDescription, portfolioImage, siteUrl } from "@/lib/seo";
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

const TITLE = `${authorName} | AI Product Manager Portfolio`;

// The favicon (app/icon.svg) and apple-touch-icon (app/apple-icon.png) come from Next's file
// conventions, which emit their own link tags.
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: TITLE,
  description: homeDescription,
  alternates: { canonical: "/" },
  openGraph: { type: "profile", url: "/", siteName: authorName, title: TITLE, description: homeDescription, images: [portfolioImage] },
  twitter: { card: "summary_large_image", title: TITLE, description: homeDescription, images: [portfolioImage.url] },
};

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
      </body>
    </html>
  );
}
