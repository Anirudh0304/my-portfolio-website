import type { Metadata } from "next";
import { hero, links } from "./content";

export const siteUrl = "https://my-portfolio-website-blush-two.vercel.app";
export const authorName = `${hero.first} ${hero.last}`;
export const homeDescription = "Portfolio of Konduri Anirudh, an AI product manager in Bengaluru. Explore case studies in AI agent design, evaluations, and advertising tools.";
const homeUrl = `${siteUrl}/`;

export const portfolioImage = {
  url: "/opengraph-image.png",
  width: 1200,
  height: 627,
  alt: "Konduri Anirudh, AI Product Manager. A folded paper plane on blue paper.",
};

const author = {
  "@type": "Person",
  "@id": `${homeUrl}#person`,
  name: authorName,
  url: homeUrl,
};

export const profileSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${homeUrl}#website`,
      url: homeUrl,
      name: `${authorName} Portfolio`,
    },
    {
      "@type": "ProfilePage",
      "@id": `${homeUrl}#profile`,
      url: homeUrl,
      description: homeDescription,
      mainEntity: {
        ...author,
        description: hero.headline,
        jobTitle: "Associate Product Manager",
        worksFor: { "@type": "Organization", name: "Revspot.ai" },
        address: { "@type": "PostalAddress", addressLocality: "Bengaluru" },
        sameAs: [links.linkedin, links.github],
      },
    },
  ],
};

export type CaseSearchDetails = {
  path: string;
  title: string;
  description: string;
  image?: typeof portfolioImage;
};

export function caseMetadata(details: CaseSearchDetails): Metadata {
  const { path, title, description, image = portfolioImage } = details;
  return {
    title: `${title} | ${authorName}`,
    description,
    alternates: { canonical: path },
    openGraph: { type: "article", url: path, siteName: authorName, title, description, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  };
}

export function caseArticleSchema(details: CaseSearchDetails) {
  const url = new URL(details.path, siteUrl).href;
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${url}#article`,
    url,
    mainEntityOfPage: url,
    headline: details.title,
    description: details.description,
    inLanguage: "en",
    author: [author],
    image: new URL((details.image ?? portfolioImage).url, siteUrl).href,
  };
}
