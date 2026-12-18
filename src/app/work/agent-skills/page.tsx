import Link from "next/link";
import CaseStudyPage from "@/components/CaseStudyPage";
import EvaluationWalkthrough from "@/components/EvaluationWalkthrough";
import { cases, evalsCasePath, growthCasePath } from "@/lib/content";
import { caseMetadata } from "@/lib/seo";

const [study] = cases;
const search = {
  path: growthCasePath,
  title: study.title,
  description: "Konduri Anirudh designed campaign skills with clear inputs, expected outputs, and evaluation criteria for an AI growth agent at Revspot.ai.",
};

export const metadata = caseMetadata(search);

export default function GrowthAgentCase() {
  return (
    <CaseStudyPage
      search={search}
      byline="Konduri Anirudh · Associate Product Manager, Revspot.ai"
      summary="I split campaign planning and execution into separately testable skills. That let our team trace a failed check to the step that produced it."
      walkthroughHref="#evaluation"
    >
      <div className="grid max-w-[65ch] gap-9 text-[17px]">
        <section>
          <h2 className="display text-[34px]">What moves from planning to execution?</h2>
          <p className="mt-3">I helped implement the skills and defined what each should return. A narrow task makes a failure easier to isolate, but the next step can lose the original constraints.</p>
          <p className="mt-3">In this example, a planner proposes 350 + 200 + 100 units. That’s 150 over the 500-unit cap. The next step needs the cap and approval status alongside the channel amounts so a proposal can’t be mistaken for an approved plan.</p>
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
            <dd>The campaign objective and a maximum spend of 500 units.</dd>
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
          <h2 className="display text-[34px]">What changed for the team</h2>
          <p className="mt-3">When a check failed, I compared the result with the expected behavior, revised the relevant skill and reran the test. To assess release readiness, I’d also check the full workflow, especially whether each handoff preserves the campaign’s constraints.</p>
        </section>
      </div>
      <Link href={evalsCasePath} className="ink-link mt-6 inline-flex min-h-11 items-center text-[16px]">
        Read how I evaluated the agent’s decisions
      </Link>
    </CaseStudyPage>
  );
}
