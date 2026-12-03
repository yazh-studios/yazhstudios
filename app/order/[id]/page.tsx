import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getOrderStatus, ORDER_ID_RE, ORDER_STATUSES } from "@/lib/orders";
import { waLink } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Track your order",
  robots: { index: false, follow: false },
};

const NOTES: Record<string, string> = {
  New: "We have your order and will confirm it on WhatsApp shortly.",
  Confirmed: "Availability confirmed. Payment details have been shared with you.",
  Paid: "Payment received. Thank you.",
  "In production": "Your piece is being printed, sanded and finished by hand.",
  Shipped: "On its way to you, insured.",
  Delivered: "Delivered. We hope it feels at home.",
};

export default async function OrderPage({ params }: { params: { id: string } }) {
  const id = params.id.toUpperCase();
  if (!ORDER_ID_RE.test(id)) notFound();

  const order = await getOrderStatus(id);

  return (
    <section className="section" style={{ paddingTop: 56 }}>
      <div className="wrap confirm">
        <span className="eyebrow">Order tracking</span>
        <h1 style={{ fontSize: "clamp(36px,5vw,60px)", marginBottom: 20 }}>Where is your piece?</h1>
        <div className="order-id">{id}</div>

        {order === "unconfigured" || order === "error" ? (
          <p className="lede" style={{ maxWidth: "none" }}>
            Live tracking is not available right now. Message us on WhatsApp with your order number and we will update you personally.
          </p>
        ) : order === null ? (
          <p className="lede" style={{ maxWidth: "none" }}>
            We can&rsquo;t find this order yet. If you just placed it, give it a minute and refresh.
          </p>
        ) : order.status === "Cancelled" ? (
          <p className="lede" style={{ maxWidth: "none" }}>This order was cancelled. Message us on WhatsApp if you have questions.</p>
        ) : (
          <>
            <p className="muted">{order.items}</p>
            <ol className="timeline" aria-label="Order progress">
              {ORDER_STATUSES.map((s, i) => {
                const idx = ORDER_STATUSES.indexOf(order.status as (typeof ORDER_STATUSES)[number]);
                const cls = idx === -1 ? "" : i < idx ? "done" : i === idx ? "done current" : "";
                return (
                  <li key={s} className={cls} aria-current={i === idx ? "step" : undefined}>
                    {s}
                    {i === idx && <div className="fine">{NOTES[s]}</div>}
                  </li>
                );
              })}
            </ol>
          </>
        )}

        <p style={{ marginTop: 28, display: "flex", gap: 20, flexWrap: "wrap", alignItems: "center" }}>
          <a href={waLink(`Hi yazh.studios, a question about order ${id}.`)} className="btn" rel="noopener noreferrer">Message us on WhatsApp</a>
          <Link href="/collections" className="link-arrow">Keep exploring</Link>
        </p>
      </div>
    </section>
  );
}
