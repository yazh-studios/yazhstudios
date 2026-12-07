"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { useCart } from "./CartProvider";

const links = [
  { href: "/collections", label: "Collections" },
  { href: "/collections?type=limited", label: "Limited Editions" },
  { href: "/atelier", label: "The Atelier" },
  { href: "/commission", label: "Commission" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const { count } = useCart();

  return (
    <header className="site-header">
      <div className="wrap bar">
        <Link href="/" className="wordmark" aria-label="yazh.studios home">
          <Image src="/logo_horizontal_rb.png" alt="" width={27} height={48} priority unoptimized className="logo-mark" />

        </Link>
        <nav id="primary-nav" className={`nav ${open ? "open" : ""}`} aria-label="Primary">
          {links.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          <Link href="/cart" aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}>
            Cart <span className="num">({count})</span>
          </Link>
          <button
            className="menu-toggle"
            aria-expanded={open}
            aria-controls="primary-nav"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </div>
    </header>
  );
}
