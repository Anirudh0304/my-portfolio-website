import type { MetadataRoute } from "next";

import { conversionCasePath, evalsCasePath, growthCasePath, preflightCasePath } from "@/lib/content";

const site = "https://kondurianirudh.netlify.app";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", growthCasePath, evalsCasePath, preflightCasePath, conversionCasePath].map((path) => ({ url: `${site}${path}` }));
}
