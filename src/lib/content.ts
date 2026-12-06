// Copy comes verbatim from the paper plane brief (portfolio-handoff/BRIEF.md).
// Case details (problem, approach, result) are carried over from the previous approved build.

export const links = {
  email: "kondurianirudh0304@gmail.com",
  linkedin: "https://www.linkedin.com/in/konduri-anirudh/",
  linkedinLabel: "linkedin.com/in/konduri-anirudh",
  github: "https://github.com/Anirudh0304",
  githubLabel: "github.com/Anirudh0304",
};

export const hero = {
  first: "Konduri",
  last: "Anirudh",
  headline: "AI Product Manager building agents that run ad campaigns and handle voice calls.",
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
  cta: { label: string; href: string };
};

// The demos ship with the site, in public/demos, so they work wherever it is hosted.
const demo = (slug: string) => `/demos/${slug}/index.html`;

export const projects: Project[] = [
  {
    slug: "tender-amendment-review",
    name: "Tender Amendment Review",
    line: "Replay real UK tender amendments and trace which bid approvals need another look.",
    chips: ["Python", "JavaScript", "Public tender data"],
    shot: "/shots/tender-amendment-review.png",
    cta: { label: "Open the live demo", href: demo("tender-amendment-review") },
  },
  {
    slug: "negative-keyword-preflight",
    name: "Negative Keyword Preflight",
    line: "A new negative keyword can block searches a campaign needs. This tool compares the current and proposed lists and flags new conflicts before launch.",
    label: "Built independently on synthetic data.",
    chips: ["TypeScript", "Rule-based matching", "Tests"],
    shot: "/shots/negative-keyword-preflight.png",
    cta: { label: "Open the live demo", href: demo("negative-keyword-preflight") },
  },
  {
    slug: "conversion-discrepancy-triage",
    name: "Conversion Discrepancy Triage",
    line: "When two conversion reports disagree, this tool validates both, suggests the next check the evidence supports, and holds back when a day of data is missing.",
    label: "Built independently on synthetic data.",
    chips: ["TypeScript", "CSV validation", "Tests"],
    shot: "/shots/conversion-discrepancy-triage.png",
    cta: { label: "Open the live demo", href: demo("conversion-discrepancy-triage") },
  },
  {
    slug: "trendsage-lite",
    name: "TrendSage Lite",
    line: "Explore the news by country, entity, and sentiment, with an NLP pipeline and a world sentiment map.",
    chips: ["Python", "NLP", "Streamlit"],
    shot: "/shots/trendsage.png",
    caption:
      "Mockup of the dashboard layout. Data: public BBC and NYT RSS headlines fetched on 6 Dec 2026, scored by the repo's own VADER, spaCy, and country-matching code.",
    cta: { label: "View on GitHub", href: "https://github.com/Anirudh0304/TrendSage-Lite" },
  },
  {
    slug: "quantpegy",
    name: "QuantPEGY",
    line: "Pick fundamentally strong stocks with the PEGY ratio, then shift the portfolio for risk-on, risk-off, and neutral market conditions.",
    chips: ["Python", "Pandas", "PyPortfolioOpt", "Streamlit"],
    shot: "/shots/quantpegy.png",
    caption: "Run on 6 Dec 2026, public data (US universe, 2020 to date, max Sharpe).",
    cta: { label: "View on GitHub", href: "https://github.com/Anirudh0304/QuantPEGY" },
  },
];

export type CaseStudy = { problem: string; approach: string; result: string };
export type Stage = {
  id: string;
  name: string;
  sub: string;
  headline: string;
  sentence: string;
  note?: string;
  caseTitle?: string;
  case?: CaseStudy;
};

export const stages: Stage[] = [
  {
    id: "discover",
    name: "Discover",
    sub: "Where every case starts",
    headline: "Start close to the problem.",
    sentence:
      "I talk to the people involved, look at the raw data, and write down what I don't know yet. Only then do I propose anything.",
    note: "Each case below begins with this step, so it doesn't get a case of its own.",
  },
  {
    id: "scope",
    name: "Scope",
    sub: "Decide what to build",
    headline: "Turn a fuzzy ask into something buildable.",
    sentence:
      "I ran discovery on how a growth product organizes campaigns, qualifies leads, and handles project setup. Then I prototyped each idea in React and Next.",
    caseTitle: "Discovery and prototypes for a growth product",
    case: {
      problem:
        "A few areas of the product, like how it organizes campaigns, qualifies leads, and handles project setup, needed clear definitions before anyone could build them.",
      approach:
        "I ran discovery on each one, wrote down the options, and built clickable prototypes in React and Next.",
      result:
        "The team could weigh decisions against working screens, so less got lost between the idea and the build.",
    },
  },
  {
    id: "build",
    name: "Build",
    sub: "Make it real enough to test",
    headline: "Design the skills an AI agent works with.",
    sentence:
      "I worked on an AI growth agent. I designed the skills it uses to plan and run ad campaigns, and helped implement them.",
    caseTitle: "Skills for an AI growth agent",
    case: {
      problem: "An AI agent is only as good as the jobs you give it and how clearly you define each one.",
      approach:
        "I broke the agent's work into skills, each with a clear goal and a clear idea of what a good result looks like.",
      result: "Each skill became something we could build, test, and improve on its own.",
    },
  },
  {
    id: "evaluate",
    name: "Evaluate",
    sub: "Prove it works",
    headline: "Write the evals, then fix the skill until it passes.",
    sentence:
      "For each skill, I wrote evals that check whether it makes the right decisions and produces the right output. When a skill failed, I changed the skill and ran the evals again.",
    caseTitle: "Evals for an agent's skills",
    case: {
      problem: "An agent can look right in a demo and still make the wrong call in a real case.",
      approach:
        "I wrote evals for each skill that test its decisions and its outputs, then iterated on the skill until it passed. While debugging the test setup, I also cut a slow agent flow down to a single call.",
      result: "Skills we could trust, and a flow that runs in roughly half the time.",
    },
  },
  {
    id: "ship",
    name: "Ship",
    sub: "Get it out, correctly",
    headline: "Google Ads, released with care.",
    sentence:
      "I introduced Google Ads to the product. Before a release, I write acceptance criteria, then run UAT and release testing against them.",
    caseTitle: "Google Ads, plus UAT and release testing",
    case: {
      problem: "A new ad platform touches many parts of a product at once, so a lot can break.",
      approach:
        "I wrote acceptance criteria for each piece, then ran UAT and release testing against them before anything went live.",
      result: "Google Ads became part of the product, with each release checked against clear criteria.",
    },
  },
];

type Stop = { title: string; meta: string; points?: string[] };

export const journey: { label: string; stops: Stop[] }[] = [
  {
    label: "Experience",
    stops: [
  {
    title: "Associate Product Manager, Revspot.ai, Bengaluru",
    meta: "Sep 2026 to present",
    points: [
      "Designed the skills an AI growth agent uses, and wrote evals that check each skill's decisions and outputs.",
      "Introduced Google Ads to the product.",
      "Ran product discovery and built prototypes in React and Next.",
      "Wrote acceptance criteria, and ran UAT and release testing.",
    ],
  },
  {
    title: "Product Management Intern, Revspot.ai",
    meta: "Jun to Aug 2026",
    points: [
      "Debugged the AI agent's harness and traced production sessions to find where it made wrong calls.",
      "Shipped fixes to the agent's codebase.",
    ],
  },
    ],
  },
  {
    label: "Education",
    stops: [{ title: "B.Tech CSE (Data Science), VIT", meta: "2022 to 2026" }],
  },
];

export const beyond = [
  {
    label: "What I'm into",
    text: "Markets and the news. Two of my side projects came from that: a stock picker built on the PEGY ratio, and a dashboard that tracks headline sentiment by country.",
  },
  {
    label: "What I'm learning",
    text: "How to tell if an AI agent is actually good. I read eval write-ups and test new agent tooling on my own projects.",
  },
  {
    label: "Something you wouldn't guess",
    text: "I helped a student team build a Mars rover that placed 13th in the world.",
  },
];
