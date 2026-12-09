import type { MetadataRoute } from "next";

import { growthCasePath } from "@/lib/content";

const site = "https://kondurianirudh.netlify.app";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${site}/` }, { url: `${site}${growthCasePath}` }];
}
