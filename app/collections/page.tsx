import type { Metadata } from "next";
import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { getProducts, SPACES } from "@/lib/products";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Collections",
  description: "Browse sculptures and objects by collection, tier or room.",
  alternates: { canonical: "/collections" },
};

type SP = { collection?: string; space?: string; tier?: string; type?: string };

function href(sp: SP, patch: Partial<SP>) {
  const merged = { ...sp, ...patch } as Record<string, string | undefined>;
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(merged)) if (v) q.set(k, v);
  const s = q.toString();
  return `/collections${s ? `?${s}` : ""}`;
}

export default async function Collections({ searchParams }: { searchParams: SP }) {
  const all = await getProducts();
  const sp = searchParams;

  const products = all.filter((p) => {
    if (sp.collection && p.collection !== sp.collection) return false;
    if (sp.tier && p.tier !== sp.tier) return false;
    if (sp.space && !p.space.includes(sp.space)) return false;
    if (sp.type === "limited" && p.fulfilment !== "Limited edition") return false;
    return true;
  });

  const Chip = ({ label, patch, active }: { label: string; patch: Partial<SP>; active: boolean }) => (
    <Link className={`chip ${active ? "active" : ""}`} href={href(sp, patch)} aria-current={active ? "true" : undefined}>
      {label}
    </Link>
  );

  return (
    <section className="section" style={{ paddingTop: 56 }}>
      <div className="wrap">
        <span className="eyebrow">Collections</span>
        <h1 style={{ fontSize: "clamp(40px,6vw,72px)", marginBottom: 40 }}>
          {sp.type === "limited" ? "Limited editions" : "The collection"}
        </h1>

        <span className="filter-label">Collection</span>
        <div className="filters">
          <Chip label="All" patch={{ collection: undefined }} active={!sp.collection} />
          <Chip label="Contemporary" patch={{ collection: "Contemporary" }} active={sp.collection === "Contemporary"} />
          <Chip label="Heritage" patch={{ collection: "Heritage" }} active={sp.collection === "Heritage"} />
        </div>

        <span className="filter-label">Room</span>
        <div className="filters">
          <Chip label="Any" patch={{ space: undefined }} active={!sp.space} />
          {SPACES.map((s) => (
            <Chip key={s} label={s} patch={{ space: s }} active={sp.space === s} />
          ))}
        </div>

        <span className="filter-label">Tier</span>
        <div className="filters">
          <Chip label="All" patch={{ tier: undefined }} active={!sp.tier} />
          <Chip label="Objects" patch={{ tier: "Objects" }} active={sp.tier === "Objects"} />
          <Chip label="Sculptures" patch={{ tier: "Sculptures" }} active={sp.tier === "Sculptures"} />
          <Chip label="Statements" patch={{ tier: "Statements" }} active={sp.tier === "Statements"} />
        </div>

        {products.length === 0 ? (
          <div style={{ padding: "48px 0" }}>
            <p className="lede">Nothing here yet.</p>
            {sp.collection === "Heritage" ? (
              <p className="muted">
                Our Heritage pieces are released by commission. <Link href="/commission" className="link-arrow">Start a conversation</Link>
              </p>
            ) : (
              <Link href="/collections" className="link-arrow">Clear filters</Link>
            )}
          </div>
        ) : (
          <div className="grid" style={{ marginTop: 24 }}>
            {products.map((p) => <ProductCard key={p.slug} product={p} />)}
          </div>
        )}
      </div>
    </section>
  );
}
