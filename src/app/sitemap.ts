import type { MetadataRoute } from "next";

import { conversionCasePath, evalsCasePath, growthCasePath, preflightCasePath } from "@/lib/content";

import { siteUrl } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", growthCasePath, evalsCasePath, preflightCasePath, conversionCasePath].map((path) => ({ url: `${siteUrl}${path}` }));
}
