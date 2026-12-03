import type { MetadataRoute } from "next";
import { getProducts } from "@/lib/products";
import { SITE_URL } from "@/lib/format";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getProducts();
  const pages = ["", "/collections", "/atelier", "/commission"].map((p) => ({ url: `${SITE_URL}${p}` }));
  return [...pages, ...products.map((p) => ({ url: `${SITE_URL}/product/${p.slug}` }))];
}
