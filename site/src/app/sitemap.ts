import type { MetadataRoute } from "next";
import { albums } from "@/lib/albums";
import { services, site } from "@/lib/site";
import { cikkek } from "@/lib/blog";

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? site.url;

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  // A statikus oldalaknál nincs lastmod: a buildidő óránként változna (a blog-robot
  // óránként épít), és a Google az ilyen megbízhatatlan dátumot figyelmen kívül hagyja.

  const staticPages: MetadataRoute.Sitemap = [
    { url: `${BASE}/`, changeFrequency: "monthly", priority: 1 },
    { url: `${BASE}/portfolio/`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE}/about/`, changeFrequency: "yearly", priority: 0.7 },
    { url: `${BASE}/contact/`, changeFrequency: "yearly", priority: 0.8 },
  ];

  const servicePages: MetadataRoute.Sitemap = services.map((s) => ({
    url: `${BASE}/${s.slug}/`,
    changeFrequency: "monthly",
    priority: 0.9,
  }));

  const albumPages: MetadataRoute.Sitemap = albums.map((a) => ({
    url: `${BASE}/portfolio/${a.slug}/`,
    changeFrequency: "yearly",
    priority: 0.6,
  }));

  // Blog: a lista csak akkor kerül be, ha már van cikk (üresen noindex).
  const lista = cikkek();
  const datum = (iso: string | null) => {
    const d = iso ? new Date(iso) : now;
    return Number.isNaN(d.getTime()) ? now : d;
  };
  const blogPages: MetadataRoute.Sitemap = lista.length
    ? [
        { url: `${BASE}/blog/`, lastModified: datum(lista[0].frissitve || lista[0].megjelent), changeFrequency: "weekly", priority: 0.7 },
        ...lista.map((c) => ({
          url: `${BASE}/blog/${c.slug}/`,
          lastModified: datum(c.frissitve || c.megjelent),
          changeFrequency: "monthly" as const,
          priority: 0.6,
        })),
      ]
    : [];

  return [...staticPages, ...servicePages, ...albumPages, ...blogPages];
}
