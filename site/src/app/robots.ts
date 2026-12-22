import type { MetadataRoute } from "next";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://maczkofoto.hu").replace(/\/$/, "");

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
      },
    ],
    // A blog RSS-hírfolyamát a Google sitemapként is olvassa — az új cikkeket így hamarabb látja.
    sitemap: [`${SITE_URL}/sitemap.xml`, `${SITE_URL}/blog/feed.xml`],
    host: SITE_URL,
  };
}
