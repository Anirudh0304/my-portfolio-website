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

// Runs before paint. Marks JS, and holds the hero blank for the intro when it will play: once per
// session, from the top of the page, never with reduced motion. A timer releases it if JS fails.
// The decision is also kept on window, because a failed hydration (a host injecting markup into
// <head>, say) re-renders <html> and wipes these classes; Flight puts them back.
const INTRO_GATE = `(function(){var d=document.documentElement;d.classList.add('js');try{if(sessionStorage.getItem('ka-intro')||location.hash||matchMedia('(prefers-reduced-motion: reduce)').matches)return;d.classList.add('intro');window.__kaIntro=1;setTimeout(function(){window.__kaIntro=0;d.classList.remove('intro')},4000)}catch(e){}})()`;

export const metadata: Metadata = {
  title: "Konduri Anirudh, AI Product Manager",
  description:
    "AI Product Manager building agents that run ad campaigns and handle voice calls. Associate Product Manager at Revspot.ai, Bengaluru.",
};

export const viewport: Viewport = { themeColor: "#D9E6EF" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        {/* Marks JS as available before paint, so the pinned layouts never flash in without it. */}
        <script dangerouslySetInnerHTML={{ __html: INTRO_GATE }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
