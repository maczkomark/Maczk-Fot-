import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { JsonLd } from "@/components/site/jsonld";
import { GUTTER } from "@/components/ui/section";
import { cikk, cikkek, datumSzoveg } from "@/lib/blog";
import { breadcrumbLd, pageMeta } from "@/lib/seo";

export const dynamicParams = false;

// A statikus exporthoz legalább egy oldal kell: amíg nincs cikk, egy helyőrző
// épül (404-es, noindex), amit sehol nem linkelünk.
const HELYORZO = "hamarosan";

export function generateStaticParams() {
  const lista = cikkek();
  return lista.length ? lista.map((c) => ({ slug: c.slug })) : [{ slug: HELYORZO }];
}

export function generateMetadata({ params }: { params: { slug: string } }) {
  const c = cikk(params.slug);
  if (!c) return { title: "A cikk nem található | Maczkó Fotó", robots: { index: false, follow: true } };
  const m = pageMeta({ title: `${c.metaCim} | Maczkó Fotó`, description: c.metaLeiras, path: `/blog/${c.slug}/` });
  return { ...m, openGraph: { ...m.openGraph, type: "article", publishedTime: c.megjelent ?? undefined, modifiedTime: c.frissitve ?? undefined } };
}

export default function CikkOldal({ params }: { params: { slug: string } }) {
  const c = cikk(params.slug);
  if (!c) notFound();

  return (
    <main>
      {/* A blog-robot strukturált adata (cikk + GYIK) */}
      {c.jsonld && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: c.jsonld }} />}
      <JsonLd
        data={breadcrumbLd([
          { name: "Főoldal", path: "/" },
          { name: "Blog", path: "/blog/" },
          { name: c.cim, path: `/blog/${c.slug}/` },
        ])}
      />

      <section className={`${GUTTER} max-w-[120rem] mx-auto pt-28 md:pt-40 pb-10 md:pb-14`}>
        <div className="max-w-3xl">
          <Link href="/blog/" className="inline-flex items-center gap-2 text-sm text-ink-400 hover:text-ink-800 transition">
            <ArrowLeft className="size-4" /> Vissza a bloghoz
          </Link>
          <p className="caption mt-8">
            <time dateTime={c.datum}>{datumSzoveg(c.datum)}</time> · Maczkó Márk
          </p>
          <h1 className="font-display text-ink-800 leading-[0.95] tracking-tight text-[clamp(2rem,5vw,4rem)] mt-4">
            {c.cim}
          </h1>
        </div>
      </section>

      <section className={`${GUTTER} max-w-[120rem] mx-auto pb-20 md:pb-28`}>
        <article className="cikk max-w-3xl" dangerouslySetInnerHTML={{ __html: c.html }} />
      </section>

      <section className="border-t border-cream-300">
        <div className={`${GUTTER} max-w-[120rem] mx-auto py-20 md:py-28 text-center`}>
          <h2 className="h-section">
            Beszéljünk arról,
            <br />
            <span className="italic text-copper-600">amit meg szeretnél örökíteni.</span>
          </h2>
          <div className="mt-10 flex justify-center gap-3 flex-wrap">
            <Link
              href="/contact"
              className="rounded-full bg-ink-800 text-cream-50 px-7 py-3.5 text-sm font-medium hover:bg-ink-900 transition"
            >
              Ajánlatot kérek
            </Link>
            <Link
              href="/portfolio"
              className="rounded-full border border-ink-800/25 px-7 py-3.5 text-sm font-medium text-ink-800 hover:bg-ink-800/5 transition"
            >
              Munkáim
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
