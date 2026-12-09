import type { Metadata } from "next";
import Link from "next/link";
import CaseStudyPage from "@/components/CaseStudyPage";
import DecisionEvalWalkthrough from "@/components/DecisionEvalWalkthrough";
import { evalsCasePath, growthCasePath } from "@/lib/content";

const title = "Evaluating the agent’s decisions";
const description = "How I wrote evaluations for an AI growth agent at Revspot.ai, and an interactive example of diagnosing a wrong action and checking the revision.";

export const metadata: Metadata = {
  title: `${title} | Konduri Anirudh`,
  description,
  alternates: { canonical: evalsCasePath },
  openGraph: {
    type: "article",
    url: evalsCasePath,
    title,
    description,
    siteName: "Konduri Anirudh",
    images: [{ url: "/opengraph-image.png", width: 1200, height: 627, alt: "Folded paper plane on blue paper" }],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/opengraph-image.png"] },
};

export default function AgentEvaluationsCase() {
  return (
    <CaseStudyPage
      title={title}
      byline="Konduri Anirudh · Associate Product Manager, Revspot.ai"
      summary="I wrote checks for what an AI growth agent decided and what it returned. When a skill failed, I revised it and reran the evaluation."
      walkthroughHref="#walkthrough"
    >
      <section id="walkthrough" aria-labelledby="eval-walkthrough-title" className="scroll-mt-5">
        <h2 id="eval-walkthrough-title" className="display text-[clamp(2.2rem,4.5vw,3.8rem)]">Find the wrong decision</h2>
        <p className="mt-3 max-w-[65ch] text-[17px]">Review the agent’s response, then compare how a revised skill handles two different inputs. This is a simulated example with fictional data.</p>
        <DecisionEvalWalkthrough />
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
