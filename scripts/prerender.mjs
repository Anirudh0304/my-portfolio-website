// Post-build: write one static HTML file per route so crawlers, link
// previews and no-JavaScript visitors get the real heading, landmark and copy
// for every page, plus a genuine 404. React still mounts into #root and
// replaces this markup as before. Content comes from src/atlas/content.js,
// the same source the app renders, so the two never drift.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { roles, projects, archive, previousDetails } from "../src/atlas/content.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const origin = "https://kondurianirudh.netlify.app";
const email = "kondurianirudh0304@gmail.com";
const template = readFileSync(join(dist, "index.html"), "utf8");

const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const slug = (t) => t.toLowerCase().replaceAll(" ", "-");
const link = (href, text) => `<a href="${esc(href)}">${esc(text)}</a>`;
const nav = `<nav aria-label="Chapters">${link("/", "About")} · ${link("/experience", "Experience")} · ${link("/projects", "Projects")} · ${link("/contact", "Contact")} · ${link("/resume.pdf", "Résumé")}</nav>`;
const featured = ["Tender Amendment Review", "Negative Keyword Preflight"];
// Keep in step with registerGroups in src/atlas/Atlas.jsx.
const groups = [
  ["Product tools", ["Conversion Discrepancy Triage"]],
  ["Machine learning & NLP", ["TrendSage Lite", "XAI Governance"]],
  ["Data & analytics", ["SQL Data Warehouse", "QuantPEGY", "Uber Analysis Dashboard", "HR Analytics"]],
  ["Software", ["Task Manager"]],
];

function page({ path, title, description, body }) {
  const url = `${origin}${path}`;
  const main = `<main id="main" class="prerender">${nav}${body}</main>`;
  return template
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/(<meta\s+name="description"\s+content=")[^"]*(")/, `$1${esc(description)}$2`)
    .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${esc(title)}$2`)
    .replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${esc(description)}$2`)
    .replace(/(<meta name="twitter:title" content=")[^"]*(")/, `$1${esc(title)}$2`)
    .replace(/(<meta name="twitter:description" content=")[^"]*(")/, `$1${esc(description)}$2`)
    .replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${url}$2`)
    .replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${url}$2`)
    .replace('<div id="root"></div>', `<div id="root">${main}</div>`);
}

function write(file, html) {
  const out = join(dist, file);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, html);
}

const apm = roles.apm;
const routes = [];

routes.push({
  path: "/",
  file: "index.html",
  title: "Anirudh — Product Management",
  description: "Anirudh is an Associate Product Manager at Revspot.ai, building and evaluating AI advertising workflows.",
  body: `<h1>Anirudh</h1>
<p>${esc(apm.title)} at ${esc(apm.company)}, ${esc(apm.place)}. I build and evaluate AI workflows for advertising.</p>
<p>${esc(apm.intro)}</p>
<h2>Selected work</h2><ul>${featured
    .map((t) => `<li>${link(`/projects/${slug(t)}`, t)}: ${esc(archive.find((a) => a.title === t).text)}</li>`)
    .join("")}</ul>
<h2>Current work</h2><ul>${apm.themes.map((t) => `<li><strong>${esc(t.title)}</strong>: ${esc(t.text)}</li>`).join("")}</ul>
<p>${link(`mailto:${email}`, "Email")} · ${link("https://www.linkedin.com/in/konduri-anirudh/", "LinkedIn")}</p>`,
});

routes.push({
  path: "/experience",
  file: "experience.html",
  title: "Experience — Anirudh",
  description: "Product management at Revspot.ai: AI advertising workflows, evaluation and reporting, after a product internship and earlier marketing work.",
  body: `<h1>Experience</h1>${Object.values(roles)
    .map(
      (r) => `<section><h2>${esc(r.company)}: ${esc(r.title)}</h2><p>${esc(r.date)} · ${esc(r.place)}</p><p>${esc(r.intro)}</p><ul>${r.themes
        .map((t) => `<li><strong>${esc(t.title)}</strong>: ${esc(t.text)}</li>`)
        .join("")}</ul></section>`,
    )
    .join("")}
<section><h2>Education</h2><p>Vellore Institute of Technology, B.Tech, Computer Science &amp; Engineering (Data Science), May 2026.</p></section>`,
});

routes.push({
  path: "/projects",
  file: "projects.html",
  title: "Projects — Anirudh",
  description: "Independent product projects on evidence review, ad launches and conversion reporting, plus earlier technical builds.",
  body: `<h1>Projects</h1>
<p>Independent projects on evidence review, ad launches, and conversion reporting.</p>
<h2>Selected work</h2><ul>${featured
    .map((t) => archive.find((a) => a.title === t))
    .map((a) => `<li>${link(`/projects/${slug(a.title)}`, a.title)} (${esc(a.type)}): ${esc(a.text)}</li>`)
    .join("")}</ul>
<h2>More projects</h2>${groups
    .map(
      ([g, titles]) => `<h3>${esc(g)}</h3><ul>${titles
        .map((t) => archive.find((a) => a.title === t))
        .map((a) => `<li>${link(`/projects/${slug(a.title)}`, a.title)} (${esc(a.type)}): ${esc(a.text)}</li>`)
        .join("")}</ul>`,
    )
    .join("")}
<h2>In development</h2><ul>${Object.values(projects)
    .map((p) => `<li>${link(`/projects/${p.id}`, p.title)}: ${esc(p.subtitle)}</li>`)
    .join("")}</ul>`,
});

routes.push({
  path: "/contact",
  file: "contact.html",
  title: "Contact — Anirudh",
  description: "Get in touch with Anirudh about product, data, or something worth building.",
  body: `<h1>Let’s talk.</h1>
<p>For a conversation about product, data, or something worth building.</p>
<p>I’m glad to talk about evaluating AI workflows, ad launch checks, conversion reporting, or a product question you’re working through.</p>
<p>${link(`mailto:${email}`, email)}</p>
<p>Based in Bengaluru, India (IST, UTC+5:30).</p>
<p>${link("https://www.linkedin.com/in/konduri-anirudh/", "LinkedIn")} · ${link("https://github.com/Anirudh0304", "GitHub")} · ${link("/resume.pdf", "Résumé")}</p>`,
});

for (const item of archive) {
  const detail = previousDetails[item.title];
  const sections =
    detail?.sections ??
    (detail
      ? [
          { title: "The idea", paragraphs: [detail.idea] },
          { title: "The build", paragraphs: [detail.build] },
          { title: "The interface", paragraphs: [detail.interface] },
        ]
      : []);
  routes.push({
    path: `/projects/${slug(item.title)}`,
    file: `projects/${slug(item.title)}.html`,
    title: `${item.title} — Anirudh`,
    description: item.text,
    body: `<h1>${esc(item.title)}</h1><p>${esc(item.text)}</p>${sections
      .map(
        (s) => `<section><h2>${esc(s.title)}</h2>${(s.paragraphs || [])
          .filter(Boolean)
          .map((p) => `<p>${esc(p)}</p>`)
          .join("")}</section>`,
      )
      .join("")}`,
  });
}

for (const p of Object.values(projects)) {
  routes.push({
    path: `/projects/${p.id}`,
    file: `projects/${p.id}.html`,
    title: `${p.title} — Anirudh`,
    description: p.subtitle,
    body: `<h1>${esc(p.title)}</h1><p>${esc(p.subtitle)}</p><p>Independent project, in development.</p>
<h2>The question</h2><p>${esc(p.question)}</p>
<h2>The process</h2><ol>${p.steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>`,
  });
}

for (const r of routes) write(r.file, page(r));

write(
  "404.html",
  page({
    path: "/404",
    title: "Page not found — Anirudh",
    description: "This address doesn’t lead to a page on Anirudh’s portfolio.",
    body: `<h1>A missing page.</h1><p>This address doesn’t lead to a chapter. Pick up the file from one of these.</p>`,
  }).replace(/<link rel="canonical"[^>]*>\s*/, ""),
);

// Known routes rewrite to their own file; everything else is a real 404.
// Explicit rules work whether or not Netlify's pretty URLs are enabled.
const rules = [
  "/about        /             301",
  "/start        /             301",
  "/writing      /projects     302",
  ...routes
    .filter((r) => r.path !== "/")
    .flatMap((r) => [
      `${r.path.padEnd(48)} /${r.file.padEnd(52)} 200`,
      `${(r.path + "/").padEnd(48)} ${r.path.padEnd(52)} 301`,
    ]),
  "/*            /404.html     404",
];
write("_redirects", rules.join("\n") + "\n");

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map((r) => `  <url><loc>${origin}${r.path}</loc></url>`).join("\n")}
</urlset>
`;
write("sitemap.xml", sitemap);

console.log(`prerendered ${routes.length} routes + 404.html, _redirects, sitemap.xml`);
