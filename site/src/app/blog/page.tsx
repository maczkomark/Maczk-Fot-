import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { JsonLd } from "@/components/site/jsonld";
import { GUTTER } from "@/components/ui/section";
import { cikkek, datumSzoveg } from "@/lib/blog";
import { breadcrumbLd, pageMeta } from "@/lib/seo";

const meta = pageMeta({
  title: "Blog — fotózási tippek esküvőhöz és rendezvényhez | Maczkó Fotó",
  description:
    "Tippek esküvőhöz, rendezvényhez, bulihoz és sporteseményhez: mire figyelj, mielőtt fotóst választasz, és hogyan lesznek jók a képek.",
  path: "/blog/",
});

// Amíg nincs cikk, a lap ne kerüljön a keresőbe
export const metadata = cikkek().length ? meta : { ...meta, robots: { index: false, follow: true } };

export default function BlogPage() {
  const lista = cikkek();

  return (
    <main>
      <JsonLd
        data={breadcrumbLd([
          { name: "Főoldal", path: "/" },
          { name: "Blog", path: "/blog/" },
        ])}
      />

      <section className={`${GUTTER} max-w-[120rem] mx-auto pt-28 md:pt-40 pb-12 md:pb-20`}>
        <p className="eyebrow">— Blog</p>
        <h1 className="font-display text-ink-800 leading-[0.9] tracking-tight text-[clamp(2.1rem,6.5vw,6rem)] mt-5">
          Fotózásról,
          <br />
          <span className="italic text-copper-600">közérthetően.</span>
        </h1>
        <p className="lead mt-8 max-w-xl">
          Tippek esküvőhöz, rendezvényhez, bulihoz és sporteseményhez: mire figyelj, mielőtt
          fotóst választasz, és hogyan lesznek jók a képek.
        </p>
      </section>

      <section className={`${GUTTER} max-w-[120rem] mx-auto pb-24 md:pb-32`}>
        {lista.length === 0 ? (
          <div className="border-t border-cream-300 pt-10 max-w-3xl">
            <p className="lead">Az első cikkek hamarosan érkeznek.</p>
            <Link href="/portfolio" className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-ink-800 hover:text-copper-600 transition">
              Addig nézd meg a munkáimat <ArrowRight className="size-4" />
            </Link>
          </div>
        ) : (
          <ol className="border-t border-cream-300">
            {lista.map((c) => (
              <li key={c.slug} className="border-b border-cream-300">
                <Link
                  href={`/blog/${c.slug}/`}
                  className="group grid gap-3 md:grid-cols-12 md:gap-10 py-8 md:py-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-copper-600 rounded-sm"
                >
                  <time dateTime={c.datum} className="caption md:col-span-2 md:pt-2">
                    {datumSzoveg(c.datum)}
                  </time>
                  <div className="md:col-span-8">
                    <h2 className="font-display text-2xl md:text-3xl text-ink-800 leading-tight tracking-tight group-hover:text-copper-600 transition-colors">
                      {c.cim}
                    </h2>
                    {c.kivonat && <p className="body mt-3 max-w-2xl">{c.kivonat}</p>}
                  </div>
                  <span className="hidden md:flex md:col-span-2 justify-end items-start pt-2 text-ink-400 group-hover:text-copper-600 transition-colors">
                    <ArrowRight className="size-5" aria-hidden />
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        )}
      </section>
    </main>
  );
}
