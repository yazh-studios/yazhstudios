import Link from "next/link";
import Art from "./Art";
import { formatINR } from "@/lib/format";
import type { Product } from "@/lib/types";

export function editionLabel(p: Product) {
  if (p.fulfilment === "Limited edition" && p.editionSize > 0) {
    return `Limited edition · ${p.editionClaimed} of ${p.editionSize} claimed`;
  }
  return p.fulfilment;
}

export default function ProductCard({ product: p }: { product: Product }) {
  return (
    <Link href={`/product/${p.slug}`} className="card">
      <Art src={p.heroImage} alt={p.name} seed={p.slug} />
      <span className="badge">{editionLabel(p)}</span>
      <h3>{p.name}</h3>
      <div className="meta">
        <span>{p.tagline}</span>
        <span style={{ color: "var(--ink)", whiteSpace: "nowrap" }}>{formatINR(p.price)}</span>
      </div>
    </Link>
  );
}
