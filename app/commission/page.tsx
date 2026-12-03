import type { Metadata } from "next";
import { CONTACT_EMAIL } from "@/lib/format";

export const metadata: Metadata = {
  title: "Commission",
  description: "Commission a bespoke piece or enquire about Heritage forms.",
  alternates: { canonical: "/commission" },
};

export default function Commission() {
  return (
    <section className="section">
      <div className="wrap two-col" style={{ alignItems: "start" }}>
        <div>
          <span className="eyebrow">Commission</span>
          <h1 style={{ fontSize: "clamp(40px,6vw,72px)", marginBottom: 24 }}>Made for you.</h1>
          <p className="lede muted">
            Choose a form, a size and a finish, or ask about our Heritage pieces. We reply personally within two working days.
          </p>
        </div>
        {/* Static mailto form for now. Replace with a server action and email provider before launch. */}
        <form className="form" action={`mailto:${CONTACT_EMAIL}`} method="post" encType="text/plain">
          <label>Name<input name="name" required autoComplete="name" /></label>
          <label>Email<input name="email" type="email" required autoComplete="email" /></label>
          <label>
            I am interested in
            <select name="interest" defaultValue="Contemporary piece">
              <option>Contemporary piece</option>
              <option>Heritage piece</option>
              <option>Custom size or finish</option>
              <option>Something else</option>
            </select>
          </label>
          <label>Tell us about it<textarea name="message" required /></label>
          <button className="btn btn-solid" type="submit" style={{ justifySelf: "start" }}>Send enquiry</button>
        </form>
      </div>
    </section>
  );
}
