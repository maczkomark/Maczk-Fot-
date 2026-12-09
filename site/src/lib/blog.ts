import fs from "fs";
import path from "path";

// A blog cikkeit a Web Manager SEO blog-robotja írja (2026-12-09). A
// `scripts/fetch-blog-robot.mjs` menti le őket ide (óránként egy GitHub-folyamat),
// az oldal építéskor ebből készít statikus oldalt — így a keresők kész HTML-t látnak.
const ROBOT_FAJL = path.join(process.cwd(), "content", "blog-robot.json");

export type Cikk = {
  slug: string;
  cim: string;
  kivonat: string;
  metaCim: string;
  metaLeiras: string;
  html: string;
  /** <script type="application/ld+json"> tartalma (cikk + GYIK), a „<” már escape-elve. */
  jsonld: string | null;
  /** ÉÉÉÉ-HH-NN, Budapest szerint */
  datum: string;
  megjelent: string | null;
  frissitve: string | null;
};

function budapestiNap(iso?: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("sv-SE", { timeZone: "Europe/Budapest" });
}

/** Az összes cikk, a legújabb elöl. */
export function cikkek(): Cikk[] {
  try {
    if (!fs.existsSync(ROBOT_FAJL)) return [];
    const j = JSON.parse(fs.readFileSync(ROBOT_FAJL, "utf8"));
    return (Array.isArray(j?.cikkek) ? j.cikkek : [])
      .filter((c: any) => c && /^[a-z0-9-]+$/.test(String(c.slug ?? "")) && c.cim && c.html)
      .map((c: any): Cikk => ({
        slug: c.slug,
        cim: c.cim,
        kivonat: c.kivonat || c.meta_leiras || "",
        metaCim: c.meta_cim || c.cim,
        metaLeiras: c.meta_leiras || c.kivonat || "",
        html: c.html,
        jsonld: c.jsonld || null,
        datum: budapestiNap(c.megjelent || c.frissitve),
        megjelent: c.megjelent ?? null,
        frissitve: c.frissitve ?? null,
      }))
      .sort((a: Cikk, b: Cikk) => (a.megjelent ?? "") < (b.megjelent ?? "") ? 1 : -1);
  } catch {
    return [];
  }
}

export function cikk(slug: string): Cikk | null {
  return cikkek().find((c) => c.slug === slug) ?? null;
}

export function datumSzoveg(datum: string): string {
  if (!datum) return "";
  const d = new Date(`${datum}T12:00:00Z`);
  return Number.isNaN(d.getTime())
    ? datum
    : d.toLocaleDateString("hu-HU", { year: "numeric", month: "long", day: "numeric", timeZone: "Europe/Budapest" });
}
