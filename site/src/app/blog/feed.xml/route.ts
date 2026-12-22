import { cikkek } from "@/lib/blog";
import { site } from "@/lib/site";

// RSS-hírfolyam a blogról. A Google sitemapként is elfogadja (a robots.txt hivatkozik rá),
// és gyakrabban olvassa, mint a sitemapet — így az új cikkeket hamarabb megtalálja.
// Minden buildnél újragenerálódik; a blog-robot minden új cikknél buildet indít.
export const dynamic = "force-static";

const BASE = (process.env.NEXT_PUBLIC_SITE_URL ?? site.url).replace(/\/$/, "");

const xml = (s: string) =>
  String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function rfc822(iso: string | null): string {
  const d = iso ? new Date(iso) : new Date();
  return (Number.isNaN(d.getTime()) ? new Date() : d).toUTCString();
}

export function GET() {
  const lista = cikkek();
  const items = lista
    .map((c) => {
      const link = `${BASE}/blog/${c.slug}/`;
      return `    <item>
      <title>${xml(c.cim)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <pubDate>${rfc822(c.megjelent || c.frissitve)}</pubDate>
      <description>${xml(c.kivonat)}</description>
    </item>`;
    })
    .join("\n");
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Maczkó Fotó blog</title>
    <link>${BASE}/blog/</link>
    <atom:link href="${BASE}/blog/feed.xml" rel="self" type="application/rss+xml"/>
    <description>Fotózás: esküvő, rendezvény, buli és sport — tippek, árak, tudnivalók.</description>
    <language>hu</language>
    <lastBuildDate>${lista[0] ? rfc822(lista[0].frissitve || lista[0].megjelent) : new Date().toUTCString()}</lastBuildDate>
${items}
  </channel>
</rss>
`;
  return new Response(body, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
