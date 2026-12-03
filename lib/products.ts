import { GoogleAuth } from "google-auth-library";
import sample from "@/data/sample-products.json";
import type { Product } from "./types";

const REVALIDATE_SECONDS = 300;

/** Turn one sheet row (keyed by lower_snake header) into a validated Product. Returns null if unusable. */
function parseRow(row: Record<string, string>): Product | null {
  const get = (k: string) => (row[k] ?? "").toString().trim();
  const num = (k: string) => {
    const n = Number(get(k).replace(/[₹,\s]/g, ""));
    return Number.isFinite(n) ? n : 0;
  };
  const list = (k: string, sep: string) =>
    get(k).split(sep).map((s) => s.trim()).filter(Boolean);

  const slug = get("slug").toLowerCase().replace(/[^a-z0-9-]/g, "-");
  const name = get("name");
  if (!slug || !name) return null;

  const collection = get("collection") === "Heritage" ? "Heritage" : "Contemporary";
  const fulfilmentRaw = get("fulfilment").toLowerCase();
  const fulfilment =
    fulfilmentRaw.startsWith("limited") ? "Limited edition"
    : fulfilmentRaw.startsWith("made") ? "Made to order"
    : "Ready to ship";
  const statusRaw = get("status").toLowerCase();
  const status = statusRaw === "draft" ? "draft" : statusRaw === "sold out" ? "sold out" : "live";
  const tierRaw = get("tier");
  const tier = (["Objects", "Sculptures", "Statements"].includes(tierRaw) ? tierRaw : "Sculptures") as Product["tier"];

  return {
    name,
    slug,
    collection,
    tier,
    space: list("space", ","),
    status,
    tagline: get("tagline"),
    description: get("description"),
    inspiration: get("inspiration"),
    price: num("price"),
    fulfilment,
    leadTimeDays: num("lead_time_days"),
    editionSize: num("edition_size"),
    editionClaimed: num("edition_claimed"),
    stock: num("stock"),
    material: get("material"),
    finish: get("finish"),
    dimensions: get("dimensions"),
    weight: get("weight"),
    care: get("care"),
    heroImage: get("hero_image"),
    galleryImages: list("gallery_images", ","),
    modelUrl: get("model_url"),
    featured: ["true", "yes", "1", "y"].includes(get("featured").toLowerCase()),
  };
}

async function fetchFromSheet(): Promise<Product[] | null> {
  const sheetId = process.env.GOOGLE_SHEET_ID;
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const key = process.env.GOOGLE_PRIVATE_KEY;
  if (!sheetId || !email || !key) return null;

  const range = process.env.GOOGLE_SHEET_RANGE || "Products!A1:Z200";
  try {
    const auth = new GoogleAuth({
      credentials: { client_email: email, private_key: key.replace(/\\n/g, "\n") },
      scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"],
    });
    const token = await auth.getAccessToken();
    const res = await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(sheetId)}/values/${encodeURIComponent(range)}`,
      {
        headers: { Authorization: `Bearer ${token}` },
        next: { revalidate: REVALIDATE_SECONDS, tags: ["products"] },
      }
    );
    if (!res.ok) {
      console.error("Google Sheets request failed", res.status);
      return null;
    }
    const data = (await res.json()) as { values?: string[][] };
    const [header, ...rows] = data.values ?? [];
    if (!header) return [];
    const keys = header.map((h) => h.trim().toLowerCase().replace(/\s+/g, "_"));
    return rows
      .map((r) => parseRow(Object.fromEntries(keys.map((k, i) => [k, r[i] ?? ""]))))
      .filter((p): p is Product => p !== null);
  } catch (err) {
    console.error("Google Sheets error", err);
    return null;
  }
}

/** All products visible on the site (draft rows are hidden). Falls back to sample data if the sheet isn't configured or fails. */
export async function getProducts(): Promise<Product[]> {
  const fromSheet = await fetchFromSheet();
  const all = fromSheet ?? (sample as unknown as Product[]);
  return all.filter((p) => p.status !== "draft");
}

export async function getProduct(slug: string): Promise<Product | undefined> {
  return (await getProducts()).find((p) => p.slug === slug);
}

export const SPACES = ["Living Room", "Entryway", "Study", "Shelf & Desk"] as const;
