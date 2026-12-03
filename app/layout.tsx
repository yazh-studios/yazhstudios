import type { Metadata } from "next";
import "@fontsource/im-fell-english/400.css";
import "@fontsource/im-fell-english/400-italic.css";
import "@fontsource/im-fell-english-sc/400.css";
import "@fontsource/spectral/400.css";
import "@fontsource/spectral/500.css";
import "@fontsource/noto-serif-tamil/400.css";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { CartProvider } from "@/components/CartProvider";
import { SITE_URL } from "@/lib/format";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "yazh.studios | Sculpture rooted in Tamil heritage",
    template: "%s | yazh.studios",
  },
  description:
    "Contemporary sculpture and objects inspired by Tamil temple art, made with 3D printing and finished by hand. Complimentary insured delivery across India.",
  openGraph: {
    siteName: "yazh.studios",
    type: "website",
    locale: "en_IN",
  },
  alternates: { canonical: "/" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <body>
        <a href="#main" className="skip-link">Skip to content</a>
        <CartProvider>
          <Header />
          <main id="main">{children}</main>
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
