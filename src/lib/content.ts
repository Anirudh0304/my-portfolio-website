// Case details (problem, approach, result) are carried over from the previous approved build.

export const links = {
  email: "kondurianirudh0304@gmail.com",
  linkedin: "https://www.linkedin.com/in/konduri-anirudh/",
  linkedinLabel: "linkedin.com/in/konduri-anirudh",
  github: "https://github.com/Anirudh0304",
  githubLabel: "github.com/Anirudh0304",
};

export const growthCasePath = "/work/agent-skills";
export const evalsCasePath = "/work/agent-evals";
export const preflightCasePath = "/work/negative-keyword-preflight";
export const conversionCasePath = "/work/conversion-discrepancy-triage";

export const workCaseId = (path: string) => `work-case-${path.slice("/work/".length)}`;

export const hero = {
  first: "Konduri",
  last: "Anirudh",
  headline: "I design and test how AI agents make decisions in ad campaigns.",
  role: "Associate Product Manager at Revspot.ai, Bengaluru.",
};

export type Project = {
  slug: string;
  name: string;
  line: string;
  label?: string;
  chips: string[];
  shot: string;
  caption?: string;
  /** One line under the description in the viewer: a decision or an honest limit. Empty renders nothing. */
  note?: string;
  cta: { label: string; href: string };
};

// The demos ship with the site, in public/demos, so they work wherever it is hosted.
const demo = (slug: string) => `/demos/${slug}/index.html`;

export const projects: Project[] = [
  {
    slug: "tender-amendment-review",
    name: "Tender Amendment Review",
    line: "I built a tool that shows bid teams which approvals to revisit when a UK tender changes.",
    chips: ["Python", "JavaScript", "Public tender data"],
    shot: "/shots/tender-amendment-review.png",
    note: "",
    cta: { label: "Open the live demo", href: demo("tender-amendment-review") },
  },
  {
    slug: "negative-keyword-preflight",
    name: "Negative Keyword Preflight",
    line: "A new negative keyword can block searches a campaign needs. This tool compares the current and proposed lists and flags new conflicts before launch.",
    label: "Built independently on synthetic data.",
    chips: ["TypeScript", "Rule-based matching", "Tests"],
    shot: "/shots/negative-keyword-preflight-result.png",
    note: "",
    cta: { label: "Open the live demo", href: demo("negative-keyword-preflight") },
  },
  {
    slug: "conversion-discrepancy-triage",
    name: "Conversion Discrepancy Triage",
    line: "When two conversion reports disagree, this tool validates both, suggests the next check the evidence supports, and holds back when a day of data is missing.",
    label: "Built independently on synthetic data.",
    chips: ["TypeScript", "CSV validation", "Tests"],
    shot: "/shots/conversion-discrepancy-triage-result.png",
    note: "An explicit zero counts as data.",
    cta: { label: "Open the live demo", href: demo("conversion-discrepancy-triage") + "?sample=missing-day" },
  },
  {
    slug: "trendsage-lite",
    name: "TrendSage Lite",
    line: "How does the tone of the news vary by country? I mapped headline sentiment to explore that question.",
    chips: ["Python", "NLP", "Streamlit"],
    shot: "/shots/trendsage.png",
    caption:
      "Dashboard mockup · BBC and NYT headlines from 6 Dec 2026",
    note: "A false match like “Roman” for Oman can skew a country’s score.",
    cta: { label: "View on GitHub", href: "https://github.com/Anirudh0304/TrendSage-Lite" },
  },
  {
    slug: "quantpegy",
    name: "QuantPEGY",
    line: "I tested how a stock screen based on price, growth and dividends behaves under different market conditions.",
    chips: ["Python", "Pandas", "PyPortfolioOpt", "Streamlit"],
    shot: "/shots/quantpegy.png",
    caption: "US equities · 2020 start · Maximum Sharpe backtest run on 6 Dec 2026",
    note: "Historical results depend on the period and stock universe. A useful comparison would be a broad US index over the same dates.",
    cta: { label: "View on GitHub", href: "https://github.com/Anirudh0304/QuantPEGY" },
  },
];

/**
 * Revspot cases. Rows left empty ("") are not rendered: Anirudh will supply the real
 * tradeoffs, artifacts, and figures. Never fill them in.
 */
export type Case = {
  slug: string;
  stage: string;
  kicker: string;
  title: string;
  subtitle: string;
  line: string;
  chips: string[];
  rows: { problem: string; role: string; decision: string; tradeoff: string; result: string; artifact: string };
};


export const cases: Case[] = [
  {
    slug: "agent-skills",
    stage: "Build",
    kicker: "Build · Make it real enough to test",
    title: "Skills for an AI growth agent",
    subtitle: "Defining and testing individual skills for campaign planning and execution.",
    line: "I designed the agent’s campaign skills and helped implement them. Each skill had a specific goal and criteria for a good output.",
    chips: [],
    rows: {
      problem: "Campaign planning and execution involve different decisions. A plausible final response can make it hard to tell which part of the workflow made the wrong call.",
      role: "As an Associate Product Manager at Revspot.ai, I designed the campaign skills, helped implement them, and wrote evaluations for their decisions and outputs.",
      decision:
        "I split the workflow into skills with distinct goals and defined what each should return. When an evaluation failed, I revised the relevant skill and ran the checks again.",
      tradeoff: "",
      result: "The team could build and check each skill independently. A failed evaluation gave us a specific part of the workflow to revisit.",
      artifact: "",
    },
  },
  {
    slug: "agent-evals",
    stage: "Evaluate",
    kicker: "Evaluate · Prove it works",
    title: "Evals for an agent's skills",
    subtitle: "Testing actions separately from responses.",
    line: "I wrote evaluations for each skill’s decisions and outputs.",
    chips: ["Role: skill design and evals", "Revspot.ai, 2026", "AI growth agent"],
    rows: {
      problem: "An agent can look right in a demo and still make the wrong call in a real case.",
      role: "I designed the skills an AI growth agent uses, wrote evals that check each skill's decisions and outputs, and helped implement them.",
      decision:
        "When a skill failed, I changed the skill and ran the evals again. While debugging the test setup, I also cut a slow agent flow down to a single call.",
      tradeoff: "",
      result: "Skills we could trust, and a flow that runs in roughly half the time.",
      artifact: "",
    },
  },
  {
    slug: "google-ads",
    stage: "Ship",
    kicker: "Ship · Get it out, correctly",
    title: "Releasing Google Ads support",
    subtitle: "How I turned requirements into release checks.",
    line: "I introduced Google Ads and ran release checks against acceptance criteria.",
    chips: [],
    rows: {
      problem: "Before introducing Google Ads, we needed a way to decide whether each workflow was ready for release.",
      role: "I wrote acceptance criteria and ran user acceptance testing and release checks.",
      decision:
        "I checked each part against its own criteria. As an illustrative example, I would block a release if a campaign preview exceeded the approved budget.",
      tradeoff: "",
      result: "We released Google Ads support with repeatable checks for the team.",
      artifact: "",
    },
  },
  {
    slug: "discovery-prototypes",
    stage: "Scope",
    kicker: "Scope · Decide what to build",
    title: "Prototyping campaign organization",
    subtitle: "Making a product choice visible.",
    line: "I ran discovery and prototyped campaign organization, lead qualification, and project setup.",
    chips: [],
    rows: {
      problem:
        "The team needed to decide how people would find and organize their campaigns.",
      role: "I led discovery, documented options and built clickable screens in React and Next.js.",
      decision:
        "I used prototypes to compare workflows. For example, a team could try finding the same campaign in a project folder and in a filtered list. This illustrates the method.",
      tradeoff: "",
      result: "The team could compare the options on working screens before implementation.",
      artifact: "",
    },
  },
];

/** Opens a case in the shared case dialog, remembering what opened it so focus can return. */
export const CASE_EVENT = "case:open";
export const openCase = (slug: string, from?: HTMLElement | null) =>
  window.dispatchEvent(new CustomEvent(CASE_EVENT, { detail: { slug, from: from ?? null } }));

type Stop = { title: string; meta: string; points?: string[] };

export const journey: { label: string; stops: Stop[] }[] = [
  {
    label: "Revspot.ai · Bengaluru",
    stops: [
      {
        title: "Associate Product Manager",
        meta: "Sep 2026 to present",
        points: [
          "I design skills for Spot, our AI growth agent, and test the decisions it makes and the answers it gives.",
          "I used transcripts to identify missed qualification steps and define quality checks for voice bots and human sales reps.",
          "I introduced Google Ads support and tested releases against the acceptance criteria I wrote.",
          "I own billing rules in Launchpad and use SQL to track revenue and customer performance.",
        ],
      },
      {
        title: "Product Management Intern",
        meta: "Jun to Aug 2026",
        points: ["I traced production sessions to find where the agent made a wrong decision and shipped fixes. I also analyzed campaign performance and budget tracking."],
      },
    ],
  },
  {
    label: "Education",
    stops: [{ title: "B.Tech in Computer Science and Engineering (Data Science)", meta: "Vellore Institute of Technology · 2022 to 2026" }],
  },
];

export const beyond = [
  {
    label: "Markets and the news",
    text: "I built a stock screener and a map of headline sentiment to explore two subjects I follow outside work.",
    projects: true,
  },
  {
    label: "What I’m exploring",
    text: "How can I tell when a fix makes an agent too cautious? I test clear requests alongside ambiguous ones to catch unnecessary questions.",
  },
  {
    label: "Team Vyadh",
    text: "I helped fund our student Mars rover by securing seven sponsorships worth about ₹3.5 lakh. Our team placed 13th at the 2025 International Rover Challenge.",
  },
];
