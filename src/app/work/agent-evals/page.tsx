import Link from "next/link";
import CaseStudyPage from "@/components/CaseStudyPage";
import DecisionEvalWalkthrough from "@/components/DecisionEvalWalkthrough";
import SyntheticCampaignEvals from "@/components/SyntheticCampaignEvals";
import { evalsCasePath, growthCasePath } from "@/lib/content";
import { caseMetadata } from "@/lib/seo";

const search = {
  path: evalsCasePath,
  title: "Evaluating an AI growth agent’s decisions",
  description: "How Konduri Anirudh checked an AI growth agent’s decisions and outputs separately at Revspot.ai, with a runnable evaluation demo using synthetic data.",
};

export const metadata = caseMetadata(search);

export default function AgentEvaluationsCase() {
  return (
    <CaseStudyPage
      search={search}
      byline="Konduri Anirudh · Associate Product Manager, Revspot.ai"
      summary="I evaluated an AI growth agent by checking its chosen action and its output separately. When a check failed, I revised the relevant skill and reran the evaluation. The fictional campaign example shows how to test a fix without causing a valid request to fail."
      walkthroughHref="#walkthrough"
    >
      <section id="walkthrough" aria-labelledby="eval-walkthrough-title" className="scroll-mt-5">
        <h2 id="eval-walkthrough-title" className="display text-[clamp(2.2rem,4.5vw,3.8rem)]">Find the wrong decision</h2>
        <p className="mt-3 max-w-[65ch] text-[17px]">Review the agent’s response, then compare how a revised skill handles two different inputs. This is a simulated example with fictional data.</p>
        <a href="#eval-demo" className="ink-link inline-flex min-h-11 items-center text-[16px]">Jump to the independent test suite</a>
        <DecisionEvalWalkthrough />
      </section>

      <section id="eval-demo" aria-labelledby="eval-demo-title" className="mt-12 scroll-mt-5">
        <h2 id="eval-demo-title" className="display text-[clamp(2.2rem,4.5vw,3.8rem)]">Run the independent evaluation</h2>
        <p className="mt-3 max-w-[65ch] text-[17px]">This is a standalone rule-based demo with fictional campaign IDs. It uses no employer assets, live accounts, or model calls. Each run executes both versions against the same five inputs and compares their action and campaign ID with the expected result.</p>
        <p className="mt-3 max-w-[65ch] text-[17px]">The first version guesses when a request is ambiguous or the supplied ID has no match. The fix asks for clarification when several campaigns match and returns no match for an unknown ID. The valid cases show that the fix still prepares the right preview.</p>
        <SyntheticCampaignEvals />
      </section>

      <div className="mt-12 grid max-w-[65ch] gap-9 text-[17px] md:mt-16">
        <section>
          <h2 className="display text-[34px]">The problem I needed to isolate</h2>
          <p className="mt-3">A campaign agent makes several decisions before it produces an answer. Polished prose can hide a wrong action. A single check on the final answer gives the team little guidance on which skill to revisit or what to change.</p>
          <p className="mt-3">I designed campaign skills, helped implement them, and wrote evaluations for their decisions and outputs. The goal was to turn failures into specific cases the team could reproduce and investigate.</p>
        </section>
        <section>
          <h2 className="display text-[34px]">What I evaluated separately</h2>
          <dl className="mt-3 divide-y divide-line border-y border-line">
            <div className="py-3">
              <dt className="font-medium">The decision</dt>
              <dd className="mt-1">Did the skill choose the right action for the information it had? In the walkthrough, two possible campaigns mean the expected action is to ask for clarification.</dd>
            </div>
            <div className="py-3">
              <dt className="font-medium">The output</dt>
              <dd className="mt-1">Given the right action, does the response meet its criteria? A clarification should identify the missing information. A preview should name the intended campaign and describe the proposed change.</dd>
            </div>
          </dl>
        </section>
        <section>
          <h2 className="display text-[34px]">From a failed check to a revision</h2>
          <p className="mt-3">When an evaluation failed, I used the expected behavior and the actual result to identify which skill to revisit. I updated that skill and reran the evaluation to see whether the revision addressed the failure.</p>
          <p className="mt-3">The fictional example shows why a nearby valid case matters too. A rule that always asks for clarification would handle the ambiguous request, but it would also slow down a clear request with a unique campaign ID. Checking both inputs distinguishes the intended behavior from an overcorrection.</p>
        </section>
        <section>
          <h2 className="display text-[34px]">What changed on the team</h2>
          <p className="mt-3">The team could evaluate individual skills and use a failing check to decide where to investigate. While debugging the test setup, I also reduced one slow agent flow to a single call. That was a separate implementation improvement.</p>
        </section>
        <section>
          <h2 className="display text-[34px]">What I would check before release</h2>
          <p className="mt-3">A passing skill check covers the behavior expressed by that test. Before release, I would also run complete workflows where multiple skills hand off decisions and check how the agent handles incomplete or conflicting information.</p>
        </section>
      </div>

      <Link href={growthCasePath} className="ink-link mt-6 inline-flex min-h-11 items-center text-[16px]">
        Read how I designed the agent’s skills
      </Link>
    </CaseStudyPage>
  );
}
