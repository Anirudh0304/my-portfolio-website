import Link from "next/link";
import type { Metadata } from "next";
import CaseStudyPage from "@/components/CaseStudyPage";
import EvaluationWalkthrough from "@/components/EvaluationWalkthrough";
import { cases, evalsCasePath, growthCasePath } from "@/lib/content";

const [study] = cases;
const title = `${study.title} | Konduri Anirudh`;
const description = "How I broke campaign work into skills with clear goals and testable outputs, with an illustrated skill brief and an interactive budget check.";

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
      <div className="grid max-w-[65ch] gap-9 text-[17px]">
        <section>
          <h2 className="display text-[34px]">What I was trying to make testable</h2>
          <p className="mt-3">Planning a campaign and acting on it involve different decisions. A final answer can sound plausible even when an earlier step misunderstood the task or ignored a constraint. If you only review the final answer, it’s hard to tell where the workflow went wrong.</p>
          <p className="mt-3">As an Associate Product Manager at Revspot.ai, I designed the skills the growth agent uses to plan and run ad campaigns, helped implement them, and wrote evaluations for their decisions and outputs.</p>
        </section>

        <section>
          <h2 className="display text-[34px]">Where I drew the skill boundaries</h2>
          <p className="mt-3">I broke campaign work into skills with distinct goals and defined what each one should return. That gave the team a smaller unit to build and a clear behavior to check when an evaluation failed.</p>
          <p className="mt-3">The design tradeoff is the handoff. Giving a skill a narrow job makes it easier to diagnose on its own, but the next skill still needs enough context to use its output correctly. A campaign plan, for example, needs to carry constraints such as the budget forward with its recommendations.</p>
        </section>
      </div>

      <section aria-labelledby="skill-brief-title" className="mt-10 border-y border-line bg-blue/45 px-4 py-5 sm:px-6 sm:py-7">
        <h2 id="skill-brief-title" className="display text-[34px]">An example skill brief</h2>
        <p className="mt-2 max-w-[60ch] text-[16px]">This fictional campaign-planning example shows how a goal becomes a testable output.</p>
        <dl className="mt-5 divide-y divide-line border-y border-line text-[16px]">
          <div className="grid gap-1 py-3 sm:grid-cols-[9rem_1fr] sm:gap-4">
            <dt className="font-medium">Job</dt>
            <dd>Propose a campaign plan for review.</dd>
          </div>
          <div className="grid gap-1 py-3 sm:grid-cols-[9rem_1fr] sm:gap-4">
            <dt className="font-medium">Inputs</dt>
            <dd>The campaign objective and a maximum spend of 500.</dd>
          </div>
          <div className="grid gap-1 py-3 sm:grid-cols-[9rem_1fr] sm:gap-4">
            <dt className="font-medium">Output</dt>
            <dd>Proposed channels and a spend amount for each, so the reviewer can check the total.</dd>
          </div>
          <div className="grid gap-1 py-3 sm:grid-cols-[9rem_1fr] sm:gap-4">
            <dt className="font-medium">Acceptance check</dt>
            <dd>Add the channel amounts and check that the total is at most 500.</dd>
          </div>
        </dl>
      </section>

      <section id="evaluation" className="mt-10 scroll-mt-5 md:mt-12" aria-labelledby="evaluation-title">
        <h2 id="evaluation-title" className="display text-[clamp(2.2rem,4.5vw,3.8rem)]">Check the proposed plan</h2>
        <p className="mt-3 max-w-[65ch] text-[17px]">Apply the acceptance check from the example brief. Judge two fictional plans against the same budget and see exactly why each passes or fails.</p>
        <EvaluationWalkthrough />
      </section>

      <div className="mt-12 grid max-w-[65ch] gap-9 text-[17px] md:mt-16">
        <section>
          <h2 className="display text-[34px]">How I worked from a failed check</h2>
          <p className="mt-3">I wrote evaluations for what the skill decided and what it returned. When a check failed, I compared the result with the expected behavior, revised the relevant skill, and reran the evaluation. In the fictional example above, the line-item total identifies the specific output requirement that failed.</p>
        </section>
        <section>
          <h2 className="display text-[34px]">What changed for the team</h2>
          <p className="mt-3">The team could build, test, and improve skills individually. A failed evaluation gave us a specific part of the workflow to revisit. To assess release readiness, I’d also check the full workflow, especially whether each handoff preserves the campaign’s constraints.</p>
        </section>
      </div>
      <Link href={evalsCasePath} className="ink-link mt-6 inline-flex min-h-11 items-center text-[16px]">
        Read how I evaluated the agent’s decisions
      </Link>
    </CaseStudyPage>
  );
}
