import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";

export const metadata: Metadata = {
  title: "The Atelier",
  description: "The story of yazh.studios: Tamil heritage, new technology and hand finishing.",
  alternates: { canonical: "/atelier" },
};

export default function Atelier() {
  return (
    <>
      <section className="section">
        <div className="wrap two-col">
          <div>
            <span className="eyebrow">The Atelier</span>
            <h1 style={{ fontSize: "clamp(40px,6vw,72px)", marginBottom: 28 }}>
              Bringing back what was nearly lost.
            </h1>
            <p className="lede muted">
              The yazh (யாழ்) was the harp of ancient Tamil poets. Its music survives only in verse.
            </p>
          </div>
          <Image src="/logo.png" alt="yazh.studios logo: a harp shaped like a swan with a peacock crest" width={500} height={500} className="logo-img" style={{ justifySelf: "center" }} priority />
        </div>
      </section>

      <section className="section dark">
        <div className="wrap two-col" style={{ alignItems: "start" }}>
          <h2>Heritage first. Technology as the tool.</h2>
          <div>
            <p>
              Tamil Nadu holds one of the great sculptural traditions: the carved stone of Mahabalipuram, the bronzes of the Chola
              era, the towering gopurams, the daily geometry of the kolam. We draw on that lineage, and we use a modern tool to
              carry it forward.
            </p>
            <p className="muted">
              Each piece is designed by us, printed in our studio, then sanded, primed and finished by hand. The finish is the
              work. We would rather release fewer pieces that read as bronze or stone than many that read as prints.
            </p>
            <p className="muted">
              Devotional forms are different. We treat them with reverence, and will release them by commission only once the
              finish and the iconography meet the standard the tradition deserves.
            </p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <span className="eyebrow">Pronunciation</span>
          <p className="lede" style={{ maxWidth: "none" }}>
            <strong style={{ fontWeight: 500 }}>yazh</strong> is pronounced roughly &ldquo;yaa-zh&rdquo;, ending in the soft Tamil <span className="tamil">ழ</span> sound, which sits between an r, an l and a zh.
          </p>
          <p style={{ marginTop: 32 }}>
            <Link href="/collections" className="btn">Explore the collection</Link>
          </p>
        </div>
      </section>
    </>
  );
}
