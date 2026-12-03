"use client";

import { useState } from "react";
import Link from "next/link";
import { useCart } from "./CartProvider";
import type { Product } from "@/lib/types";

function PincodeCheck({ product }: { product: Product }) {
  const [pin, setPin] = useState("");
  const [msg, setMsg] = useState("");

  function check(e: React.FormEvent) {
    e.preventDefault();
    if (!/^[1-9][0-9]{5}$/.test(pin)) {
      setMsg("Please enter a valid 6-digit pincode.");
      return;
    }
    // Placeholder: replace with a courier serviceability API (e.g. Shiprocket, Delhivery) in production.
    const days = product.leadTimeDays + 4;
    setMsg(
      product.fulfilment === "Ready to ship"
        ? `Estimated delivery in about ${days} days. Insured and complimentary.`
        : `Made for you, then delivered in about ${days}+ days. Insured and complimentary.`
    );
  }

  return (
    <div>
      <form className="pin" onSubmit={check}>
        <label htmlFor="pincode" className="sr-only" style={{ position: "absolute", left: -9999 }}>
          Delivery pincode
        </label>
        <input
          id="pincode"
          inputMode="numeric"
          maxLength={6}
          placeholder="Delivery pincode"
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
        />
        <button className="btn" type="submit">Check</button>
      </form>
      <p className="fine" aria-live="polite" style={{ minHeight: 22 }}>{msg}</p>
    </div>
  );
}

export default function PurchasePanel({ product: p }: { product: Product }) {
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const soldOut =
    p.status === "sold out" ||
    (p.fulfilment === "Ready to ship" && p.stock <= 0) ||
    (p.fulfilment === "Limited edition" && p.editionSize > 0 && p.editionClaimed >= p.editionSize);

  const maxQty =
    p.fulfilment === "Ready to ship" ? Math.max(1, Math.min(p.stock, 5))
    : p.fulfilment === "Limited edition" ? 1
    : 3;

  const cta = p.fulfilment === "Ready to ship" ? "Add to cart" : p.fulfilment === "Limited edition" ? "Claim yours" : "Reserve yours";

  function onAdd() {
    add(
      { slug: p.slug, name: p.name, price: p.price, fulfilment: p.fulfilment, leadTimeDays: p.leadTimeDays, maxQty },
      qty
    );
    setAdded(true);
  }

  return (
    <div>
      {soldOut ? (
        <p><strong>Currently unavailable.</strong> <Link href="/commission" className="link-arrow">Ask about a commission</Link></p>
      ) : (
        <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
          {maxQty > 1 && (
            <div className="qty" role="group" aria-label="Quantity">
              <button type="button" aria-label="Decrease quantity" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
              <span aria-live="polite">{qty}</span>
              <button type="button" aria-label="Increase quantity" onClick={() => setQty((q) => Math.min(maxQty, q + 1))}>+</button>
            </div>
          )}
          <button className="btn btn-solid" onClick={onAdd}>{cta}</button>
        </div>
      )}
      {added && (
        <p className="fine" role="status" style={{ marginTop: 14 }}>
          Added. <Link href="/cart" className="link-arrow">View cart</Link>
        </p>
      )}
      <PincodeCheck product={p} />
    </div>
  );
}
