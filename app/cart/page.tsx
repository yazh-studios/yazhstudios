"use client";

import Link from "next/link";
import { useCart } from "@/components/CartProvider";
import { formatINR } from "@/lib/format";

export default function CartPage() {
  const { items, total, setQty, remove, ready } = useCart();
  const longest = items.reduce((m, i) => Math.max(m, i.leadTimeDays), 0);
  const hasMadeToOrder = items.some((i) => i.fulfilment !== "Ready to ship");

  return (
    <section className="section" style={{ paddingTop: 56 }}>
      <div className="wrap" style={{ maxWidth: 860 }}>
        <span className="eyebrow">Your cart</span>
        <h1 style={{ fontSize: "clamp(40px,6vw,64px)", marginBottom: 36 }}>Cart</h1>

        {!ready ? null : items.length === 0 ? (
          <>
            <p className="lede">Your cart is empty.</p>
            <Link href="/collections" className="btn">Explore the collection</Link>
          </>
        ) : (
          <>
            {items.map((i) => (
              <div className="cart-row" key={i.slug}>
                <div className="art" aria-hidden="true" />
                <div>
                  <h3><Link href={`/product/${i.slug}`}>{i.name}</Link></h3>
                  <p className="fine" style={{ margin: "4px 0 10px" }}>{i.fulfilment}</p>
                  <div className="qty" role="group" aria-label={`Quantity for ${i.name}`}>
                    <button aria-label="Decrease" onClick={() => setQty(i.slug, i.qty - 1)}>−</button>
                    <span>{i.qty}</span>
                    <button aria-label="Increase" onClick={() => setQty(i.slug, i.qty + 1)}>+</button>
                  </div>
                  <button className="link-arrow" style={{ background: "none", border: 0, borderBottom: "1px solid", marginLeft: 8 }} onClick={() => remove(i.slug)}>Remove</button>
                </div>
                <div style={{ fontFamily: "var(--body)", fontSize: 22 }}>{formatINR(i.price * i.qty)}</div>
              </div>
            ))}

            <div className="cart-total"><span>Total</span><span>{formatINR(total)}</span></div>
            <p className="fine">
              Inclusive of GST. Complimentary insured delivery.
              {hasMadeToOrder && ` Your order ships together, in about ${longest + 4} days, once the made-to-order pieces are finished.`}
            </p>

            <Link href="/checkout" className="btn btn-solid" style={{ marginTop: 20 }}>Place your order</Link>
            <p className="fine" style={{ marginTop: 14 }}>
              No payment now. We confirm availability on WhatsApp, then send secure payment details.
            </p>
          </>
        )}
      </div>
    </section>
  );
}
