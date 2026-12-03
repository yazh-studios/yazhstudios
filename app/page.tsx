import Link from "next/link";
import JourneyHero from "@/components/JourneyHero";
import ProductCard from "@/components/ProductCard";
import { getProducts } from "@/lib/products";
import { formatINR } from "@/lib/format";

export const revalidate = 300;

export default async function Home() {
  const products = await getProducts();
  const limited = products.filter((p) => p.fulfilment === "Limited edition").slice(0, 3);
  const bazaar = products.slice(0, 3);

  return (
    <>
      {/* 1. The east gate: arrival scene */}
      <JourneyHero />
      <div className="frieze" aria-hidden="true" />

      {/* 2. The gate inscription: brand statement */}
      <section className="section">
        <div className="wrap two-col">
          <div>
            <span className="eyebrow">The inscription</span>
            <h2>
              <span className="tamil">யாழ்</span>, the lost harp.
            </h2>
          </div>
          <div>
            <p className="lede" style={{ maxWidth: "none" }}>
              The yazh was the harp of ancient Tamil poets, praised in the Sangam verses and lost as a living instrument.
            </p>
            <p className="muted">
              We carry the same spirit forward. Every piece begins as a Tamil form: a gopuram, a kolam, an elephant carved on a
              temple wall. It is then designed, printed, sanded and finished by hand until it reads as bronze or stone, not
              plastic.
            </p>
            <Link href="/atelier" className="link-arrow">Read our story</Link>
          </div>
        </div>
      </section>

      {/* 3. Two lanes */}
      <section className="section night">
        <div className="wrap">
          <span className="eyebrow">Two lanes</span>
          <h2 style={{ marginBottom: 44, maxWidth: "18ch" }}>Choose your way down the street.</h2>
          <div className="doors">
            <Link href="/collections?collection=Contemporary" className="door">
              <span className="tag">Open now</span>
              <h3>Contemporary</h3>
              <p className="muted" style={{ margin: 0 }}>Tamil sculptural language, reduced to form and light.</p>
            </Link>
            <Link href="/commission" className="door">
              <span className="tag">By commission</span>
              <h3>Heritage</h3>
              <p className="muted" style={{ margin: 0 }}>Devotional forms, released only when the finish and iconography are right.</p>
            </Link>
          </div>
        </div>
      </section>
      <div className="frieze" aria-hidden="true" />

      {/* 4. The bazaar: shop by room */}
      <section className="section" id="bazaar">
        <div className="wrap">
          <span className="eyebrow">The bazaar</span>
          <h2 style={{ marginBottom: 36 }}>Begin with the room.</h2>
          <div className="filters">
            {["Living Room", "Entryway", "Study", "Shelf & Desk"].map((s) => (
              <Link key={s} className="chip" href={`/collections?space=${encodeURIComponent(s)}`}>{s}</Link>
            ))}
          </div>
          <div className="grid">
            {bazaar.map((p) => <ProductCard key={p.slug} product={p} />)}
          </div>
          <p style={{ marginTop: 44 }}><Link href="/collections" className="link-arrow">See every piece</Link></p>
        </div>
      </section>

      {/* 5. Sculptors' lane: the making */}
      <section className="section night lane">
        <div className="wrap">
          <span className="eyebrow">The sculptors&rsquo; lane</span>
          <h2 style={{ marginBottom: 20, maxWidth: "20ch" }}>Not printed and posted. Finished.</h2>
          <p className="muted" style={{ maxWidth: "52ch", marginBottom: 52 }}>
            Chola sculptors worked in wax, clay and metal, and finished every figure by hand. We use a new tool, and keep the old standard.
          </p>
          <ul className="steps">
            <li><h3>Design</h3><p className="muted">Each form is drawn from a Tamil source, then resolved in 3D.</p></li>
            <li><h3>Print</h3><p className="muted">Printed in durable PETG, in our own studio, in small runs.</p></li>
            <li><h3>Sand and prime</h3><p className="muted">Layer lines are removed by hand, by stages, until the surface is true.</p></li>
            <li><h3>Finish</h3><p className="muted">Copper, bronze or stone-effect finishes, applied and patinated by hand.</p></li>
          </ul>
        </div>
      </section>
      <div className="frieze" aria-hidden="true" />

      {/* 6. Temple courtyard: limited editions */}
      {limited.length > 0 && (
        <section className="section">
          <div className="wrap">
            <span className="eyebrow">The temple courtyard</span>
            <h2 style={{ marginBottom: 20 }}>Numbered. Never reissued.</h2>
            <p className="muted" style={{ maxWidth: "52ch", marginBottom: 48 }}>
              Each edition is capped and numbered, and arrives with a certificate of authenticity. When an edition is claimed, it is closed.
            </p>
            <div className="grid">
              {limited.map((p) => <ProductCard key={p.slug} product={p} />)}
            </div>
            <p className="fine" style={{ marginTop: 32 }}>
              From {formatINR(Math.min(...limited.map((p) => p.price)))}. Complimentary insured delivery.
            </p>
          </div>
        </section>
      )}

      {/* 7. Trust: before you leave the street */}
      <section className="section night" style={{ paddingTop: 72, paddingBottom: 72 }}>
        <div className="wrap">
          <span className="eyebrow">Before you leave the street</span>
          <div className="trust">
            <div><strong>Insured delivery</strong>Complimentary across India, in protective packaging.</div>
            <div><strong>Prices in rupees</strong>GST included. No surprises at checkout.</div>
            <div><strong>Made with care</strong>Every piece is hand-finished and inspected before dispatch.</div>
            <div><strong>Authenticity</strong>Limited editions arrive numbered, with a certificate.</div>
          </div>
        </div>
      </section>
    </>
  );
}
