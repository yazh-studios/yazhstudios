import { NextResponse } from "next/server";
import { getProducts } from "@/lib/products";
import { appendOrder, newOrderId } from "@/lib/orders";
import { formatINR } from "@/lib/format";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/* Best-effort rate limit (per server instance). On serverless hosting each instance has its own memory,
   so treat this as a speed bump, not a wall. You confirm every order by hand before any work starts. */
const hits = new Map<string, number[]>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;

function limited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > MAX_PER_WINDOW;
}

const clean = (v: unknown, max: number) =>
  typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "";

function fail(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function POST(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") ?? "unknown").split(",")[0].trim();
  if (limited(ip)) return fail("Too many orders from this connection. Please try again in a few minutes.", 429);

  const len = Number(req.headers.get("content-length") ?? 0);
  if (len > 20_000) return fail("Request too large.", 413);

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return fail("Invalid request.");
  }

  // Honeypot: real visitors never see or fill this field.
  if (clean(body.company, 50)) return fail("Invalid request.");

  const name = clean(body.name, 80);
  const phoneRaw = clean(body.phone, 20).replace(/[\s\-()]/g, "").replace(/^(\+91|91|0)(?=\d{10}$)/, "");
  const email = clean(body.email, 120);
  const address = clean(body.address, 300);
  const city = clean(body.city, 60);
  const state = clean(body.state, 60);
  const pincode = clean(body.pincode, 6);
  const notes = clean(body.notes, 500);

  if (name.length < 2) return fail("Please enter your name.");
  if (!/^[6-9]\d{9}$/.test(phoneRaw)) return fail("Please enter a valid 10-digit mobile number.");
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail("That email address doesn't look right.");
  if (address.length < 8) return fail("Please enter your full delivery address.");
  if (city.length < 2) return fail("Please enter your city.");
  if (state.length < 2) return fail("Please enter your state.");
  if (!/^[1-9]\d{5}$/.test(pincode)) return fail("Please enter a valid 6-digit pincode.");

  // Items: only slug and quantity are trusted from the browser. Prices always come from the product sheet.
  const rawItems = Array.isArray(body.items) ? body.items.slice(0, 20) : [];
  const wanted = new Map<string, number>();
  for (const it of rawItems) {
    const slug = clean((it as { slug?: unknown })?.slug, 100);
    const qty = Math.floor(Number((it as { qty?: unknown })?.qty));
    if (!slug || !Number.isFinite(qty) || qty < 1) continue;
    wanted.set(slug, Math.min((wanted.get(slug) ?? 0) + qty, 10));
  }
  if (wanted.size === 0) return fail("Your cart is empty.");

  const products = await getProducts();
  const problems: string[] = [];
  const lines: { name: string; qty: number; price: number; fulfilment: string; lead: number }[] = [];

  for (const [slug, qty] of wanted) {
    const p = products.find((x) => x.slug === slug);
    if (!p) { problems.push("One of the pieces in your cart is no longer available."); continue; }
    const editionLeft = p.editionSize > 0 ? p.editionSize - p.editionClaimed : Infinity;
    const maxQty =
      p.fulfilment === "Ready to ship" ? Math.min(p.stock, 5)
      : p.fulfilment === "Limited edition" ? Math.min(1, editionLeft)
      : 3;
    if (p.status === "sold out" || maxQty <= 0) { problems.push(`${p.name} is currently unavailable.`); continue; }
    if (qty > maxQty) { problems.push(`Only ${maxQty} of ${p.name} can be ordered right now.`); continue; }
    lines.push({ name: p.name, qty, price: p.price, fulfilment: p.fulfilment, lead: p.leadTimeDays });
  }
  if (problems.length) return fail([...new Set(problems)].join(" "), 409);

  const total = lines.reduce((n, l) => n + l.qty * l.price, 0);
  const longestLead = Math.max(...lines.map((l) => l.lead));
  const madeToOrder = lines.some((l) => l.fulfilment !== "Ready to ship");
  const orderId = newOrderId();
  const itemsText = lines.map((l) => `${l.qty} x ${l.name} (${formatINR(l.price)})`).join("; ");
  const fulfilmentText = madeToOrder
    ? `Made to order: ready in about ${longestLead} days, then delivery`
    : `Ready to ship: dispatch in about ${longestLead} days`;

  const created = new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata", hour12: false });
  const saved = await appendOrder([
    orderId, created, "New", name, phoneRaw, email, address, city, state, pincode,
    itemsText, String(total), fulfilmentText, notes,
  ]);

  const whatsappText = [
    `Hi yazh.studios, I've placed order ${orderId}.`,
    "",
    ...lines.map((l) => `${l.qty} x ${l.name}: ${formatINR(l.price * l.qty)}`),
    `Total: ${formatINR(total)} (GST included, insured delivery)`,
    "",
    `Name: ${name}`,
    `Deliver to: ${city}, ${state} ${pincode}`,
    "",
    "Please confirm availability and send the payment details.",
  ].join("\n");

  return NextResponse.json({ orderId, total, whatsappText, saved });
}
