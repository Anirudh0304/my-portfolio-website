import Link from "next/link";
import { links } from "@/lib/content";

export default function NotFound() {
  return (
    <main className="min-h-svh bg-blue px-[var(--edge)] py-24">
      <Link href="/" className="ink-link">Konduri Anirudh</Link>
      <h1 className="display mt-12 text-6xl">Page not found</h1>
      <p className="mt-5">This link may be out of date. Here’s where to find my work.</p>
      <nav className="mt-6 flex flex-wrap gap-6">
        <Link className="ink-link" href="/#work">Selected work</Link>
        <a className="ink-link" href="/resume.pdf">Résumé (PDF)</a>
        <a className="ink-link" href={`mailto:${links.email}`}>Email me</a>
      </nav>
    </main>
  );
}
