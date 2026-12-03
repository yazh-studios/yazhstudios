import { GoogleAuth } from "google-auth-library";
import { randomInt } from "node:crypto";

/* Order IDs avoid look-alike characters (no I, L, O, 0, 1) so they are easy to read out on WhatsApp. */
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export const ORDER_ID_RE = /^YZ-[A-HJKMNP-Z2-9]{6}$/;

export function newOrderId(): string {
  let s = "";
  for (let i = 0; i < 6; i++) s += ALPHABET[randomInt(ALPHABET.length)];
  return `YZ-${s}`;
}

export const ORDER_STATUSES = ["New", "Confirmed", "Paid", "In production", "Shipped", "Delivered"] as const;

/** Column order of the Orders sheet (row 1 must hold these headers, in this order). */
export const ORDER_COLUMNS = [
  "order_id", "created_at", "status", "name", "phone", "email", "address", "city", "state", "pincode",
  "items", "total_inr", "fulfilment", "notes",
] as const;

function config() {
  const id = process.env.GOOGLE_ORDERS_SHEET_ID;
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const key = process.env.GOOGLE_PRIVATE_KEY;
  if (!id || !email || !key) return null;
  return { id, email, key, tab: process.env.GOOGLE_ORDERS_TAB || "Orders" };
}

export function ordersConfigured(): boolean {
  return config() !== null;
}

async function token(c: NonNullable<ReturnType<typeof config>>): Promise<string | null | undefined> {
  const auth = new GoogleAuth({
    credentials: { client_email: c.email, private_key: c.key.replace(/\\n/g, "\n") },
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });
  return auth.getAccessToken();
}

/** Appends one order row. Returns true only if Google confirmed the write. Never throws. */
export async function appendOrder(row: string[]): Promise<boolean> {
  const c = config();
  if (!c) return false;
  try {
    const t = await token(c);
    const range = `${c.tab}!A:${String.fromCharCode(64 + ORDER_COLUMNS.length)}`;
    const res = await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(c.id)}/values/${encodeURIComponent(range)}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`,
      {
        method: "POST",
        headers: { Authorization: `Bearer ${t}`, "Content-Type": "application/json" },
        body: JSON.stringify({ values: [row] }),
        cache: "no-store",
      }
    );
    if (!res.ok) {
      console.error("Orders sheet append failed", res.status);
      return false;
    }
    return true;
  } catch (err) {
    console.error("Orders sheet error", err);
    return false;
  }
}

export interface OrderStatusView {
  orderId: string;
  status: string;
  createdAt: string;
  items: string;
  total: string;
}

/** Looks up one order for the tracking page. Exposes no personal details. */
export async function getOrderStatus(orderId: string): Promise<OrderStatusView | null | "unconfigured" | "error"> {
  const c = config();
  if (!c) return "unconfigured";
  try {
    const t = await token(c);
    const range = `${c.tab}!A:${String.fromCharCode(64 + ORDER_COLUMNS.length)}`;
    const res = await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(c.id)}/values/${encodeURIComponent(range)}`,
      { headers: { Authorization: `Bearer ${t}` }, cache: "no-store" }
    );
    if (!res.ok) return "error";
    const data = (await res.json()) as { values?: string[][] };
    const row = (data.values ?? []).find((r) => r[0] === orderId);
    if (!row) return null;
    return {
      orderId,
      createdAt: row[1] ?? "",
      status: row[2] || "New",
      items: row[10] ?? "",
      total: row[11] ?? "",
    };
  } catch (err) {
    console.error("Order lookup error", err);
    return "error";
  }
}
