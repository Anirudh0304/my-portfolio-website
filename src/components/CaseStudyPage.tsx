import Link from "next/link";
import type { ReactNode } from "react";
import { links, evalsCasePath, workCaseId } from "@/lib/content";
import { caseArticleSchema, type CaseSearchDetails } from "@/lib/seo";
import { caseArtifacts } from "@/lib/case-artifacts";
import CaseArtifact from "./CaseArtifact";
import CaseFlightTrail from "./CaseFlightTrail";
import JsonLd from "./JsonLd";
import CopyCaseLink from "./CopyCaseLink";

type CaseStudyPageProps = {
  search: CaseSearchDetails;
  byline: string;
  summary: string;
  walkthroughHref: string;
  demo?: string;
  children: ReactNode;
};

export default function CaseStudyPage({ search, byline, summary, walkthroughHref, demo, children }: CaseStudyPageProps) {
  const artifact = caseArtifacts.get(search.path);
  const workTarget = `/#${workCaseId(search.path)}`;
  return (
    <>
      <JsonLd data={caseArticleSchema(search)} />
      <header className="bg-blue">
        <nav aria-label="Portfolio" className="mx-auto flex max-w-[76rem] flex-wrap items-center justify-between gap-x-5 px-[var(--edge)] py-2 text-[15px]">
          <Link href="/" className="inline-flex min-h-11 items-center font-medium">Konduri Anirudh</Link>
          <Link href={workTarget} scroll={false} className="ink-link inline-flex min-h-11 items-center">Back to work</Link>
        </nav>
      </header>
      <main>
        <article aria-labelledby="case-study-title">
          <header className="border-b border-line bg-blue">
            <div className="mx-auto grid max-w-[76rem] items-center gap-4 px-[var(--edge)] pb-8 pt-7 md:grid-cols-[minmax(0,1fr)_minmax(15rem,34%)] md:gap-8 md:pb-14 md:pt-12">
              <div className="min-w-0">
                <CaseFlightTrail path={search.path} />
                <h1 id="case-study-title" className="display max-w-[15ch] text-[clamp(3.1rem,7vw,6rem)]">{search.title}</h1>
                <p className="mt-3 text-[16px] font-medium">{byline}</p>
                <p className="mt-4 max-w-[53ch] text-[18px]">{summary}</p>
                <div className="mt-5 flex flex-wrap items-start gap-x-5 gap-y-2">
                  <a href={walkthroughHref} className="inline-flex min-h-11 items-center bg-navy px-4 text-[16px] font-medium text-white hover:bg-[#1b3a5c]">{search.path === evalsCasePath ? "Try one example" : "Try the walkthrough"}</a>
                  {demo && <a href={demo} className="ink-link inline-flex min-h-11 items-center">Open live demo</a>}
                  {search.path === evalsCasePath && <a className="ink-link inline-flex min-h-11 items-center" href="#eval-demo">Run five simulated tests</a>}
                  <CopyCaseLink />
                </div>
              </div>
              {artifact && (
                <aside aria-label="Case preview" className="min-w-0 [&>span]:bg-paper/65">
                  <CaseArtifact artifact={artifact} />
                </aside>
              )}
            </div>
          </header>
          <div className="relative mx-auto max-w-[76rem] pl-[max(var(--col),28px)] pr-[var(--edge)]">
            <span aria-hidden className="rail top-0 bottom-0" />
            <div className="max-w-[48rem] py-9 md:py-12">
              {children}
              <footer className="mt-9 flex flex-wrap gap-x-6 border-t border-line pt-4">
                <Link href={workTarget} scroll={false} className="ink-link inline-flex min-h-11 items-center text-[16px]">Back to selected work</Link>
                <a className="ink-link inline-flex min-h-11 items-center" href={`mailto:${links.email}`}>Email me</a>
                <a className="ink-link inline-flex min-h-11 items-center" href="/resume.pdf">Résumé (PDF)</a>
              </footer>
            </div>
          </div>
        </article>
      </main>
    </>
  );
}
