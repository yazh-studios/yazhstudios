import Link from "next/link";

export default function NotFound() {
  return (
    <section className="section">
      <div className="wrap">
        <span className="eyebrow">404</span>
        <h1 style={{ marginBottom: 24 }}>This page has wandered off.</h1>
        <Link href="/collections" className="btn">Explore the collection</Link>
      </div>
    </section>
  );
}
