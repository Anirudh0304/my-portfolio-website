import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import CopyCaseLink from "@/components/CopyCaseLink";
import EvaluationWalkthrough from "@/components/EvaluationWalkthrough";
import { cases, growthCasePath } from "@/lib/content";

const [study] = cases;
const title = `${study.title} | Konduri Anirudh`;
const description = "How I designed campaign skills for an AI growth agent, and an interactive example of how to check whether a proposed plan stays within budget.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: growthCasePath },
  openGraph: {
    type: "article",
    url: growthCasePath,
    title,
    description,
    siteName: "Konduri Anirudh",
    images: [{ url: "/opengraph-image.png", width: 1200, height: 627, alt: "Folded paper plane on blue paper" }],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/opengraph-image.png"] },
};

export default function GrowthAgentCase() {
  return (
    <>
      <header className="bg-blue">
        <nav aria-label="Portfolio" className="mx-auto flex max-w-[76rem] flex-wrap items-center justify-between gap-x-5 px-[var(--edge)] py-2 text-[15px]">
          <Link href="/" className="inline-flex min-h-11 items-center font-medium">Konduri Anirudh</Link>
          <Link href="/#work" className="ink-link inline-flex min-h-11 items-center">Back to work</Link>
        </nav>
      </header>
      <main>
        <article aria-labelledby="growth-case-title">
          <header className="border-b border-line bg-blue">
            <div className="mx-auto grid max-w-[76rem] items-center gap-4 px-[var(--edge)] pb-8 pt-7 sm:grid-cols-[minmax(0,1fr)_minmax(7rem,25%)] md:gap-8 md:pb-14 md:pt-12">
              <div>
                <h1 id="growth-case-title" className="display max-w-[15ch] text-[clamp(3.1rem,7vw,6rem)]">{study.title}</h1>
                <p className="mt-3 text-[16px] font-medium">Konduri Anirudh · Associate Product Manager, Revspot.ai</p>
                <p className="mt-4 max-w-[53ch] text-[18px]">{study.line}</p>
                <div className="mt-5 flex flex-wrap items-start gap-x-5 gap-y-2">
                  <a href="#evaluation" className="inline-flex min-h-11 items-center bg-navy px-4 text-[16px] font-medium text-white hover:bg-[#1b3a5c]">Try the walkthrough</a>
                  <CopyCaseLink />
                </div>
              </div>
              <div className="hidden justify-center sm:flex">
                <Image src="/plane/plane_cut.png" alt="" width={240} height={240} className="plane-blue h-auto w-full max-w-60 object-contain" />
              </div>
            </div>
          </header>
          <div className="relative mx-auto max-w-[76rem] pl-[max(var(--col),28px)] pr-[var(--edge)]">
            <span aria-hidden className="rail top-0 bottom-0" />
            <div className="max-w-[48rem] py-9 md:py-12">
              <section id="evaluation" className="scroll-mt-5" aria-labelledby="evaluation-title">
                <h2 id="evaluation-title" className="display text-[clamp(2.2rem,4.5vw,3.8rem)]">What an evaluation can catch</h2>
                <p className="mt-3 max-w-[65ch] text-[17px]">A campaign plan can look sensible while its line items exceed the budget. Judge two plans against the same rule. This walkthrough uses fictional inputs.</p>
                <EvaluationWalkthrough />
              </section>
              <div className="mt-12 grid gap-8 md:mt-16">
                {([
                  ["Problem", study.rows.problem],
                  ["My role", study.rows.role],
                  ["Decision", study.rows.decision],
                  ["Result", study.rows.result],
                ] as const).map(([label, body]) => (
                  <section key={label}>
                    <h2 className="display text-[34px]">{label}</h2>
                    <p className="mt-2 max-w-[65ch] text-[17px]">{body}</p>
                  </section>
                ))}
              </div>
              <footer className="mt-9 border-t border-line pt-4">
                <Link href="/#work" className="ink-link inline-flex min-h-11 items-center text-[16px]">Back to selected work</Link>
              </footer>
            </div>
          </div>
        </article>
      </main>
    </>
  );
}
