import type { MetadataRoute } from "next";
import { guides } from "@/content/guides";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const publicRoutes: Array<{ path: string; priority: number; changeFrequency: "weekly" | "monthly" | "yearly" }> = [
    { path: "/", priority: 1, changeFrequency: "weekly" },
    { path: "/section-8-notice", priority: 0.9, changeFrequency: "weekly" },
    { path: "/section-8-notice/form-3a", priority: 0.9, changeFrequency: "weekly" },
    { path: "/section-8-notice/grounds", priority: 0.9, changeFrequency: "weekly" },
    { path: "/section-8-notice/validity", priority: 0.9, changeFrequency: "weekly" },
    { path: "/rent-increase-notice", priority: 0.9, changeFrequency: "weekly" },
    { path: "/rent-increase-notice/form-4a", priority: 0.9, changeFrequency: "weekly" },
    { path: "/renters-rights-act-information-sheet", priority: 0.8, changeFrequency: "monthly" },
    { path: "/written-statement-of-terms", priority: 0.8, changeFrequency: "monthly" },
    { path: "/pricing", priority: 0.8, changeFrequency: "monthly" },
    { path: "/sample-pack", priority: 0.8, changeFrequency: "monthly" },
    { path: "/faqs", priority: 0.7, changeFrequency: "monthly" },
    { path: "/guides", priority: 0.7, changeFrequency: "weekly" },
    { path: "/about", priority: 0.4, changeFrequency: "yearly" },
    { path: "/editorial-policy", priority: 0.4, changeFrequency: "yearly" },
    { path: "/contact", priority: 0.4, changeFrequency: "yearly" },
    { path: "/privacy", priority: 0.2, changeFrequency: "yearly" },
    { path: "/terms", priority: 0.2, changeFrequency: "yearly" },
    { path: "/refunds", priority: 0.2, changeFrequency: "yearly" },
    { path: "/disclaimer", priority: 0.2, changeFrequency: "yearly" },
    { path: "/accessibility", priority: 0.2, changeFrequency: "yearly" },
    { path: "/cookies", priority: 0.2, changeFrequency: "yearly" },
    { path: "/security", priority: 0.3, changeFrequency: "yearly" },
    { path: "/legal-updates", priority: 0.3, changeFrequency: "monthly" },
  ];

  return [
    ...publicRoutes.map((route) => ({
      url: `${site.url}${route.path}`,
      lastModified: now,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    })),
    ...guides.map((guide) => ({
      url: `${site.url}/guides/${guide.slug}`,
      lastModified: new Date(guide.updated),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
