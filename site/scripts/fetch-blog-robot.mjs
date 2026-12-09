// A Web Manager SEO blog-robotjának cikkei → content/blog-robot.json (2026-12-09).
//
// A maczkofoto.hu statikus oldal (GitHub Pages, nincs szerver), ezért a robot
// cikkeit építéskor tesszük ki: ez a szkript lementi őket, a src/lib/blog.ts
// pedig ebből készíti a /blog/ oldalakat. Óránként a (tároló gyökerében lévő)
// .github/workflows/blog-robot.yml futtatja; ha változott a fájl, commitol, és
// elindítja az oldal építését (nextjs.yml).
//
// A végpont címe (benne a projekt kulcsával) a BLOG_ROBOT_API környezeti
// változóban van (GitHub-titok), a nyilvános tárolóba nem kerül.
//
// Ha a manager nem elérhető vagy hibát ad, a meglévő fájl marad.
//
//   cd site && BLOG_ROBOT_API=https://adminsite.mmdigital.hu/api/marketing/blog/<kulcs> node scripts/fetch-blog-robot.mjs

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const gyoker = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const celFajl = path.join(gyoker, "content", "blog-robot.json");
const ALAP = String(process.env.BLOG_ROBOT_API || "").trim().replace(/\/+$/, "");

const SLUG = /^[a-z0-9-]+$/;

async function kerj(url) {
  const r = await fetch(url, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(30000) });
  if (!r.ok) throw new Error(`${r.status} — ${url.replace(ALAP, "<api>")}`);
  return r.json();
}

function regiMentes() {
  try {
    const j = JSON.parse(fs.readFileSync(celFajl, "utf8"));
    return Array.isArray(j?.cikkek) ? j.cikkek : [];
  } catch {
    return [];
  }
}

async function main() {
  if (!ALAP) {
    console.log("A BLOG_ROBOT_API nincs megadva, a meglévő content/blog-robot.json marad.");
    return;
  }

  let lista;
  try {
    lista = await kerj(`${ALAP}?limit=2000`);
  } catch (e) {
    console.log(`A blog-robot listája nem érhető el (${e.message}), a meglévő fájl marad.`);
    return;
  }
  if (lista?.ok !== true || !Array.isArray(lista.cikkek)) {
    console.log("A blog-robot válasza nem használható, a meglévő fájl marad.");
    return;
  }

  const regi = new Map(regiMentes().map((c) => [c.slug, c]));
  const cikkek = [];
  for (const t of lista.cikkek) {
    const slug = String(t.slug ?? "");
    if (!SLUG.test(slug)) continue;
    const r = regi.get(slug);
    // Ha nem változott azóta, nem kérjük le újra
    if (r && r.frissitve === t.frissitve && r.html) {
      cikkek.push(r);
      continue;
    }
    let c;
    try {
      c = (await kerj(`${ALAP}/${encodeURIComponent(slug)}`))?.cikk;
    } catch (e) {
      // Egy cikk hibája miatt ne tűnjenek el a többiek: ilyenkor most semmit nem írunk át
      console.log(`A(z) „${slug}” cikk nem tölthető le (${e.message}), a meglévő fájl marad.`);
      return;
    }
    if (!c?.html || !c?.cim) continue;
    cikkek.push({
      slug,
      cim: c.cim,
      kivonat: c.kivonat ?? null,
      meta_cim: c.meta_cim ?? null,
      meta_leiras: c.meta_leiras ?? null,
      html: c.html,
      jsonld: c.jsonld ?? null,
      megjelent: c.megjelent ?? null,
      frissitve: c.frissitve ?? t.frissitve ?? null,
    });
  }

  cikkek.sort((a, b) => String(b.megjelent ?? "").localeCompare(String(a.megjelent ?? "")) || a.slug.localeCompare(b.slug));
  // Nincs benne lekérési időpont, így csak valódi változásnál lesz új commit
  const uj = JSON.stringify({ forras: "MM Digital Web Manager — SEO blog-robot", cikkek }, null, 2) + "\n";
  const most = fs.existsSync(celFajl) ? fs.readFileSync(celFajl, "utf8") : "";
  if (uj === most) {
    console.log(`Nincs változás (${cikkek.length} cikk).`);
    return;
  }
  fs.writeFileSync(celFajl, uj);
  console.log(`Blog-robot cikkek frissítve: ${cikkek.length} cikk.`);
}

main().catch((e) => {
  // A hiba ne törje el a folyamatot: a meglévő fájl marad
  console.log(`Váratlan hiba (${e?.message ?? e}), a meglévő fájl marad.`);
});
