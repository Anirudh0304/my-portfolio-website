import Link from "next/link";
import { conversionCasePath } from "@/lib/content";

export default function HowIWork() {
  return (
    <section id="loop" data-section data-tone="paper" aria-labelledby="process-title" className="relative bg-paper">
      <span className="rail top-0 bottom-0" aria-hidden />
      <div className="pr-[var(--edge)] pb-12 pl-[var(--col)] pt-10">
        <h2 id="process-title" className="display text-[clamp(48px,6vw,84px)]">How I work</h2>
        <p className="mt-5 max-w-[60ch] text-lg">I test what happens when the data is incomplete. My first report comparison counted a missing day as zero. I changed the rule to require a row for every shared date, then tested a missing day and a confirmed zero separately.</p>
        <Link href={conversionCasePath} className="ink-link mt-3 inline-flex min-h-11 items-center">See how the comparison changed</Link>
      </div>
    </section>
  );
}
