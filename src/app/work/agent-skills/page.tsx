import Link from "next/link";
import type { Metadata } from "next";
import CaseStudyPage from "@/components/CaseStudyPage";
import EvaluationWalkthrough from "@/components/EvaluationWalkthrough";
import { cases, evalsCasePath, growthCasePath } from "@/lib/content";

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
    <CaseStudyPage
      title={study.title}
      byline="Konduri Anirudh · Associate Product Manager, Revspot.ai"
      summary={study.line}
      walkthroughHref="#evaluation"
    >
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
      <Link href={evalsCasePath} className="ink-link mt-6 inline-flex min-h-11 items-center text-[16px]">
        Read how I evaluated the agent’s decisions
      </Link>
    </CaseStudyPage>
  );
}
