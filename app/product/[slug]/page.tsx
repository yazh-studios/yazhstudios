import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Art from "@/components/Art";
import ProductCard, { editionLabel } from "@/components/ProductCard";
import PurchasePanel from "@/components/PurchasePanel";
import { getProduct, getProducts } from "@/lib/products";
import { formatINR, SITE_URL } from "@/lib/format";

export const revalidate = 300;
export const dynamicParams = true;

export async function generateStaticParams() {
  return (await getProducts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const p = await getProduct(params.slug);
  if (!p) return {};
  return {
    title: p.name,
    description: `${p.tagline} ${p.description}`.slice(0, 158),
    alternates: { canonical: `/product/${p.slug}` },
    openGraph: { images: p.heroImage ? [p.heroImage] : undefined },
  };
}

export default async function ProductPage({ params }: { params: { slug: string } }) {
  const p = await getProduct(params.slug);
  if (!p) notFound();

  const related = (await getProducts()).filter((x) => x.slug !== p.slug && x.tier === p.tier).slice(0, 3);
  const soldOut = p.status === "sold out";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.description,
    image: p.heroImage ? [p.heroImage, ...p.galleryImages] : undefined,
    brand: { "@type": "Brand", name: "yazh.studios" },
    material: p.material,
    url: `${SITE_URL}/product/${p.slug}`,
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: p.price,
      availability: soldOut ? "https://schema.org/SoldOut" : "https://schema.org/InStock",
      url: `${SITE_URL}/product/${p.slug}`,
    },
  };

  const specs: [string, string][] = [
    ["Material", p.material],
    ["Finish", p.finish],
    ["Dimensions", p.dimensions],
    ["Weight", p.weight],
    ["Care", p.care],
  ];

  const promise =
    p.fulfilment === "Ready to ship"
      ? `Ready to ship. Dispatches in ${p.leadTimeDays} days.`
      : `Made for you. Ready in about ${p.leadTimeDays} days.`;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <section className="section" style={{ paddingTop: 48 }}>
        <div className="wrap">
          <p className="fine" style={{ marginBottom: 28 }}>
            <Link href="/collections">Collections</Link> / <Link href={`/collections?collection=${p.collection}`}>{p.collection}</Link> / {p.name}
          </p>
          <div className="pdp">
            <div className="pdp-gallery">
              <Art src={p.heroImage} alt={p.name} seed={p.slug} priority />
              {p.galleryImages.map((src, i) => (
                <Art key={src} src={src} alt={`${p.name}, view ${i + 2}`} seed={`${p.slug}${i}`} />
              ))}
            </div>

            <div className="pdp-info">
              <span className="eyebrow">{p.collection} · {p.tier}</span>
              <h1 style={{ fontSize: "clamp(36px,5vw,60px)" }}>{p.name}</h1>
              <p className="lede muted" style={{ marginTop: 14 }}>{p.tagline}</p>
              <div className="price">{formatINR(p.price)}</div>
              <p className="fine">Inclusive of GST. Complimentary insured delivery.</p>

              <div className="edition">
                <strong>{editionLabel(p)}</strong>
                <div className="fine">{promise}</div>
                {p.fulfilment === "Limited edition" && p.editionSize > 0 && (
                  <div className="bar" aria-hidden="true">
                    <i style={{ width: `${Math.min(100, (p.editionClaimed / p.editionSize) * 100)}%` }} />
                  </div>
                )}
              </div>

              <PurchasePanel product={p} />

              <p style={{ marginTop: 36 }}>{p.description}</p>

              <table className="spec">
                <tbody>
                  {specs.filter(([, v]) => v).map(([k, v]) => (
                    <tr key={k}><th scope="row">{k}</th><td>{v}</td></tr>
                  ))}
                </tbody>
              </table>

              {p.inspiration && (
                <>
                  <span className="eyebrow">The lineage</span>
                  <p className="muted">{p.inspiration}</p>
                </>
              )}
              {p.modelUrl && (
                <p><a href={p.modelUrl} className="link-arrow" rel="noopener noreferrer" target="_blank">View in 3D</a></p>
              )}
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section" style={{ background: "var(--limestone-2)" }}>
          <div className="wrap">
            <h2 style={{ marginBottom: 40 }}>Also in this tier</h2>
            <div className="grid">{related.map((r) => <ProductCard key={r.slug} product={r} />)}</div>
          </div>
        </section>
      )}
    </>
  );
}
