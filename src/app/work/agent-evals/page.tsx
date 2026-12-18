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
      summary="Two campaigns match “Pause the trial campaign.” The agent picks one. At Revspot, I tested decisions separately from the wording of the reply. Try this fictional example to see why."
      walkthroughHref="#walkthrough"
    >
      <section id="walkthrough" aria-labelledby="eval-walkthrough-title" className="scroll-mt-5">
        <h2 id="eval-walkthrough-title" className="display text-[clamp(2.2rem,4.5vw,3.8rem)]">Find the wrong decision</h2>
        <p className="mt-3 max-w-[65ch] text-[17px]">Review the agent’s response, then compare how a revised skill handles two different inputs. This is a simulated example with fictional data.</p>
        <a href="#eval-demo" className="ink-link inline-flex min-h-11 items-center text-[16px]">Skip to the five simulated tests</a>
        <DecisionEvalWalkthrough />
      </section>

      <section id="eval-demo" aria-labelledby="eval-demo-title" className="mt-12 scroll-mt-5">
        <h2 id="eval-demo-title" className="display text-[clamp(2.2rem,4.5vw,3.8rem)]">Run five simulated tests</h2>
        <p className="mt-3 max-w-[65ch] text-[17px]">This rule-based simulation uses fictional IDs. It compares the action and campaign ID for five requests before and after a change. The results describe this demo only.</p>
        <p className="mt-3 max-w-[65ch] text-[17px]">The first version guesses when a request is ambiguous or the supplied ID has no match. The fix asks for clarification when several campaigns match and returns no match for an unknown ID. The valid cases show that the fix still prepares the right preview.</p>
        <SyntheticCampaignEvals />
      </section>

      <div className="mt-12 grid max-w-[65ch] gap-9 text-[17px] md:mt-16">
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
          <h2 className="display text-[34px]">What I changed after a failure</h2>
          <p className="mt-3">At Revspot, I helped implement the skills and wrote checks that pointed the team to the step that failed. I revised that skill and ran the checks again.</p>
          <p className="mt-3">In the simulation, asking every user to clarify would fix the ambiguous request, but slow down someone who provided an exact campaign ID. That’s why the tests include both.</p>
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
