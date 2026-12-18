import Image from "next/image";
import CaseStudyPage from "@/components/CaseStudyPage";
import PreflightWalkthrough from "@/components/PreflightWalkthrough";
import { preflightCasePath } from "@/lib/content";
import { caseMetadata } from "@/lib/seo";

const demo = "/demos/negative-keyword-preflight/index.html";
const shot = "/shots/negative-keyword-preflight.png";
const search = {
  path: preflightCasePath,
  title: "Negative Keyword Preflight",
  description: "Compare current and proposed negative keyword lists, identify new conflicts on must-keep searches, and see the rule behind each match.",
  image: { url: shot, width: 1600, height: 1000, alt: "Negative Keyword Preflight prototype with sample campaign inputs" },
};

export const metadata = caseMetadata(search);

const sections = [
  {
    title: "The decision before launch",
    paragraphs: [
      "A paid-search reviewer adds negatives to filter out irrelevant searches. If a proposed rule also blocks a search the campaign intentionally targets, the reviewer needs to decide whether to pause the edit and which rule to revisit.",
      "I built an independent prototype for that review. I defined the input workflow, implemented the rule matcher and comparison, and wrote test fixtures. The prototype works on intended searches and the current and proposed lists supplied by the reviewer.",
    ],
  },
  {
    title: "Why I compare two lists",
    paragraphs: [
      "My first version showed whether a search matched a negative in the proposed list. A reviewer could see the matching rule, but still had to check the old list to tell whether the edit caused the conflict.",
      "I kept the rule explanation and added a comparison of both lists. Each search now shows whether a conflict is new, existing, removed, unchanged, or uncertain. I gave must-keep searches a distinct review status so a critical conflict stands out from ordinary warnings. Unsupported inputs can leave a result uncertain, which gives the reviewer a reason to inspect the rule before relying on the comparison.",
    ],
  },
  {
    title: "The test that changed the matcher",
    paragraphs: [
      "The first matcher looked at only the first 16 words of a query before checking exact equality. A negative containing those same 16 words incorrectly matched a 17-word search, because truncation had removed the word that made the two strings different.",
      "I kept the 16-word boundary for the simulation and required equal full lengths before returning an exact match. On the same synthetic fixture, the old build flagged a match and the revised build returned no direct exact match. Separate fixtures cover the match types and comparison outcomes.",
    ],
  },
  {
    title: "What I would validate next",
    paragraphs: [
      "The tool models a limited subset of text matching. Campaign assignments and other platform settings are outside the supplied inputs. The prototype has been checked against synthetic fixtures. Demand, review time savings, and campaign impact remain unmeasured.",
      "I would give paid-search reviewers the same proposed edit in their usual workflow and in the prototype. I would compare how often they find the new must-keep conflict, how often they mistake a pre-existing conflict for a new one, and how long it takes them to identify the triggering rule.",
    ],
  },
];

export default function NegativeKeywordPreflightCase() {
  return (
    <CaseStudyPage
      search={search}
      byline="Konduri Anirudh · Independent product prototype"
      summary="A negative keyword can stop an ad appearing for a search. I built a check that shows which valuable searches a proposed edit could block."
      demo={demo}
      walkthroughHref="#walkthrough"
    >
      <section id="walkthrough" aria-labelledby="walkthrough-title" className="scroll-mt-5">
        <h2 id="walkthrough-title" className="display text-[clamp(2.2rem,4.5vw,3.8rem)]">Make the launch call</h2>
        <p className="mt-3 max-w-[65ch] text-[17px]">Review a synthetic list edit and decide whether it can proceed. Quotation marks indicate phrase match, square brackets indicate exact match, and unmarked terms use broad match.</p>
        <PreflightWalkthrough />
      </section>
      <div className="mt-12 grid gap-9 md:mt-16">
        {sections.map((section) => (
          <section key={section.title}>
            <h2 className="display text-[34px]">{section.title}</h2>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph} className="mt-3 max-w-[65ch] text-[17px]">{paragraph}</p>
            ))}
          </section>
        ))}
      </div>
      <section aria-labelledby="demo-title" className="mt-12 border-t border-line pt-7">
        <h2 id="demo-title" className="display text-[34px]">Run the prototype</h2>
        <p className="mt-3 max-w-[65ch] text-[17px]">Restore the sample to replay the walkthrough. Remove both new rules. Two searches lose their new conflicts, including the protected search that matched both rules.</p>
        <figure className="mt-5">
          <a href="/shots/negative-keyword-preflight-result.png" target="_blank" rel="noopener noreferrer" className="block">
            <Image src="/shots/negative-keyword-preflight-result.png" alt="Both new negative rules match the protected search for free project management software" width={1512} height={374} sizes="(min-width: 960px) 768px, 85vw" className="h-auto w-full border border-line" />
          </a>
          <figcaption className="mt-2 text-[14px] text-muted">The broad rule “free” and the exact search both block this protected query in the simulation. Open the image for a larger view.</figcaption>
        </figure>
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
          <a href={demo} className="inline-flex min-h-11 items-center bg-navy px-4 text-[16px] font-medium text-white hover:bg-[#1b3a5c]">Open the live demo</a>
          <a href="https://support.google.com/google-ads/answer/2453972" className="ink-link inline-flex min-h-11 items-center text-[16px]">Google Ads match rules</a>
        </div>
      </section>
    </CaseStudyPage>
  );
}
