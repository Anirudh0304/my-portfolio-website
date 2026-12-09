import type { Metadata } from "next";
import Image from "next/image";
import CaseStudyPage from "@/components/CaseStudyPage";
import ConversionTriageWalkthrough from "@/components/ConversionTriageWalkthrough";
import { conversionCasePath } from "@/lib/content";

const title = "Conversion Discrepancy Triage";
const description = "How I designed a report comparison that withholds a conversion gap when the evidence is incomplete. Try the missing-day walkthrough.";
const demoRoot = "/demos/conversion-discrepancy-triage";
const shot = "/shots/conversion-discrepancy-triage.png";

export const metadata: Metadata = {
  title: `${title} | Konduri Anirudh`,
  description,
  alternates: { canonical: conversionCasePath },
  openGraph: {
    type: "article",
    url: conversionCasePath,
    title,
    description,
    siteName: "Konduri Anirudh",
    images: [{ url: shot, width: 1600, height: 1000, alt: "Conversion Discrepancy Triage prototype with its report inputs and assessment" }],
  },
  twitter: { card: "summary_large_image", title, description, images: [shot] },
};

const sections = [
  {
    title: "The decision before explaining the gap",
    paragraphs: [
      "When a marketer sees fewer conversions in an ads report than in an analytics report, the difference can prompt a campaign change or a tracking investigation. Before recommending either, I wanted the tool to answer a more basic question: do these reports cover the same event and dates?",
      "I built an independent prototype to make that decision explicit. I designed the report review, implemented the comparison and recommendation rules, and wrote fixtures to test when the tool should show a difference or withhold it.",
    ],
  },
  {
    title: "Why I made coverage a requirement",
    paragraphs: [
      "The first version put reporting settings beside a totals comparison. It sometimes substituted zero for a missing row, which turned an incomplete export into a result that looked definitive.",
      "I changed the comparison to use the selected event from each report and only the dates both reports cover. Each report needs an explicit row for every day in that shared range. A row with a confirmed zero counts. If a day has no row, the tool shows which report is incomplete and withholds the totals comparison.",
      "I also reset the replaced report’s settings and the shared event mapping after a CSV upload. Changing a selected event clears the mapping too. The reviewer has to confirm that the new inputs describe the same business action.",
    ],
  },
  {
    title: "What the tests showed",
    paragraphs: [
      "On the missing-day fixture, the old version treated the reports as comparable and calculated 37 for the incomplete Ads report. The revised version showed insufficient evidence and withheld the gap. With the complete CSV pair, it compared 56 and 55 and displayed a difference of one conversion.",
      "Other fixtures check explicit zeros, partially overlapping date ranges, unrelated events, and malformed files. A separate timing-mismatch example directs the reviewer to align reporting bases. A settings difference can guide the next check, but the tool does not infer that it caused the conversion gap.",
    ],
  },
  {
    title: "What I would validate next",
    paragraphs: [
      "I would test the tool with practitioners using approved, redacted report pairs with known issues. I’d compare their usual workflow with the prototype and measure whether they find the right source check, how often they draw an unsupported conclusion, and how long it takes to decide what to verify.",
      "The current prototype has been checked against synthetic fixtures. Practitioner demand, time savings, and tracking outcomes remain unmeasured.",
    ],
  },
];

export default function ConversionDiscrepancyCase() {
  return (
    <CaseStudyPage
      title={title}
      byline="Konduri Anirudh · Independent product prototype"
      summary="I built a tool that checks whether two conversion reports can be compared, explains what evidence is missing, and suggests what to verify next."
      walkthroughHref="#walkthrough"
    >
      <section id="walkthrough" aria-labelledby="conversion-walkthrough-title" className="scroll-mt-5">
        <h2 id="conversion-walkthrough-title" className="display text-[clamp(2.2rem,4.5vw,3.8rem)]">One day is missing</h2>
        <p className="mt-3 max-w-[65ch] text-[17px]">Review two synthetic campaign reports and decide whether there’s enough evidence to calculate a conversion gap. Then make the call again with a corrected export.</p>
        <ConversionTriageWalkthrough />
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

      <section aria-labelledby="conversion-demo-title" className="mt-12 border-t border-line pt-7">
        <h2 id="conversion-demo-title" className="display text-[34px]">Replay the report comparison</h2>
        <p className="mt-3 max-w-[65ch] text-[17px]">Open the demo and choose the incomplete export sample, then try the comparable pair. You can also download the three synthetic CSVs used in this walkthrough.</p>
        <figure className="mt-5">
          <Image src={shot} alt="The prototype showing the report setup and comparison assessment" width={1600} height={1000} sizes="(min-width: 960px) 768px, 85vw" className="h-auto w-full border border-line" />
          <figcaption className="mt-2 text-[14px] text-muted">Conversion Discrepancy Triage with synthetic sample data.</figcaption>
        </figure>
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
          <a href={`${demoRoot}/index.html`} className="inline-flex min-h-11 items-center bg-navy px-4 text-[16px] font-medium text-white hover:bg-[#1b3a5c]">Open the live demo</a>
          <a href={`${demoRoot}/samples/report-a.csv`} download className="ink-link inline-flex min-h-11 items-center text-[16px]">Analytics CSV</a>
          <a href={`${demoRoot}/samples/report-b-missing-day.csv`} download className="ink-link inline-flex min-h-11 items-center text-[16px]">Incomplete Ads CSV</a>
          <a href={`${demoRoot}/samples/report-b.csv`} download className="ink-link inline-flex min-h-11 items-center text-[16px]">Complete Ads CSV</a>
        </div>
      </section>
    </CaseStudyPage>
  );
}
