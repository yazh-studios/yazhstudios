"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "@/components/CartProvider";
import { formatINR, WHATSAPP_DISPLAY, waLink } from "@/lib/format";

interface Done {
  orderId: string;
  waUrl: string;
}

const empty = { name: "", phone: "", email: "", address: "", city: "", state: "", pincode: "", notes: "", company: "" };

export default function Checkout() {
  const { items, total, clear, ready } = useCart();
  const [f, setF] = useState(empty);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<Done | null>(null);

  const set = (k: keyof typeof empty) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setF((prev) => ({ ...prev, [k]: e.target.value }));

  // After a short pause, open WhatsApp automatically. The button stays on screen in case the browser blocks it.
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => {
      window.location.href = done.waUrl;
    }, 1800);
    return () => clearTimeout(t);
  }, [done]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...f, items: items.map((i) => ({ slug: i.slug, qty: i.qty })) }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong. Please try again.");
        return;
      }
      clear();
      setDone({ orderId: data.orderId, waUrl: waLink(data.whatsappText) });
    } catch {
      setError("We couldn't reach the server. Please check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <section className="section" style={{ paddingTop: 56 }}>
        <div className="wrap confirm">
          <span className="eyebrow">Order received</span>
          <h1 style={{ fontSize: "clamp(36px,5vw,60px)", marginBottom: 20 }}>One more step.</h1>
          <div className="order-id" aria-label="Your order number">{done.orderId}</div>
          <p className="lede" style={{ maxWidth: "none" }}>
            Send your order to us on WhatsApp so we can confirm availability and share payment details.
          </p>
          <p className="muted">Opening WhatsApp for you now. If nothing happens, tap the button below.</p>
          <p style={{ marginTop: 28, display: "flex", gap: 20, flexWrap: "wrap", alignItems: "center" }}>
            <a href={done.waUrl} className="btn btn-solid" rel="noopener noreferrer">Send order on WhatsApp</a>
            <Link href={`/order/${done.orderId}`} className="link-arrow">Track this order</Link>
          </p>
          <p className="fine" style={{ marginTop: 28 }}>
            Your order is not confirmed until we reply on WhatsApp. Keep the order number above for reference.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="section" style={{ paddingTop: 56 }}>
      <div className="wrap">
        <span className="eyebrow">Checkout</span>
        <h1 style={{ fontSize: "clamp(40px,6vw,64px)", marginBottom: 36 }}>Your details</h1>

        {!ready ? null : items.length === 0 ? (
          <>
            <p className="lede">Your cart is empty.</p>
            <Link href="/collections" className="btn">Explore the collection</Link>
          </>
        ) : (
          <div className="checkout">
            <form className="form" onSubmit={submit} noValidate>
              <div className="hp" aria-hidden="true">
                <label>Company<input name="company" tabIndex={-1} autoComplete="off" value={f.company} onChange={set("company")} /></label>
              </div>
              <div className="row2">
                <label>Full name<input name="name" required autoComplete="name" value={f.name} onChange={set("name")} /></label>
                <label>Mobile number<input name="phone" required type="tel" inputMode="tel" autoComplete="tel" placeholder="10-digit number" value={f.phone} onChange={set("phone")} /></label>
              </div>
              <label>Email (optional)<input name="email" type="email" autoComplete="email" value={f.email} onChange={set("email")} /></label>
              <label>Delivery address<textarea name="address" required autoComplete="street-address" style={{ minHeight: 100 }} value={f.address} onChange={set("address")} /></label>
              <div className="row2">
                <label>City<input name="city" required autoComplete="address-level2" value={f.city} onChange={set("city")} /></label>
                <label>State<input name="state" required autoComplete="address-level1" value={f.state} onChange={set("state")} /></label>
              </div>
              <label>Pincode<input name="pincode" required inputMode="numeric" maxLength={6} autoComplete="postal-code" value={f.pincode} onChange={(e) => setF((p) => ({ ...p, pincode: e.target.value.replace(/\D/g, "") }))} /></label>
              <label>Notes (optional)<textarea name="notes" style={{ minHeight: 90 }} placeholder="Finish preferences, gifting note, anything we should know" value={f.notes} onChange={set("notes")} /></label>

              {error && <div className="form-error" role="alert">{error}</div>}

              <div>
                <button className="btn btn-solid" type="submit" disabled={busy}>{busy ? "Placing order…" : "Place order"}</button>
              </div>
              <p className="fine">
                Placing an order does not charge you. We will confirm on WhatsApp ({WHATSAPP_DISPLAY}) and then share payment details.
                We use your details only to fulfil and deliver your order.
              </p>
            </form>

            <aside className="summary" aria-label="Order summary">
              <h3 style={{ marginBottom: 14 }}>Your order</h3>
              {items.map((i) => (
                <div className="summary-line" key={i.slug}>
                  <span>{i.qty} × {i.name}</span>
                  <span>{formatINR(i.price * i.qty)}</span>
                </div>
              ))}
              <div className="summary-total"><span>Total</span><span>{formatINR(total)}</span></div>
              <p className="fine" style={{ marginTop: 14 }}>Inclusive of GST. Complimentary insured delivery across India.</p>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}
