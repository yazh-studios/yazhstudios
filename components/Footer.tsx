import Link from "next/link";
import { CONTACT_EMAIL, WHATSAPP_DISPLAY, waLink } from "@/lib/format";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="frieze" aria-hidden="true" />
      <div className="wrap">
        <div className="footer-grid">
          <div>
            <div className="wordmark" style={{ fontSize: 34, marginBottom: 14 }}>
              <span style={{ color: "inherit" }}>yazh<span>.</span>studios</span>
            </div>
            <p style={{ maxWidth: "38ch", color: "rgba(244,239,230,0.7)" }}>
              Sculpture rooted in Tamil heritage, made with new technology and finished by hand.
            </p>
          </div>
          <div>
            <h4>Explore</h4>
            <Link href="/collections">Collections</Link>
            <Link href="/collections?type=limited">Limited Editions</Link>
            <Link href="/atelier">The Atelier</Link>
            <Link href="/commission">Commission</Link>
          </div>
          <div>
            <h4>Contact</h4>
            <a href={waLink()} rel="noopener noreferrer">WhatsApp {WHATSAPP_DISPLAY}</a>
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
            <p style={{ color: "rgba(244,239,230,0.6)", fontSize: 14, marginTop: 12 }}>
              Complimentary insured delivery across India. All prices include GST.
            </p>
          </div>
        </div>
        <div className="footer-base">
          <span>© {new Date().getFullYear()} yazh.studios</span>
          <span>Shipping, returns and privacy policies to be added before launch.</span>
        </div>
      </div>
    </footer>
  );
}
