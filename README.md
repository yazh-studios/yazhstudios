# yazh.studios

Next.js 14 storefront for sculpture rooted in Tamil heritage. India only, prices in INR (GST included).
Products come from a private Google Sheet. Orders are saved to a separate private Google Sheet, then handed to WhatsApp.

## Run
    npm install
    cp .env.example .env.local     # fill in values (all optional to start)
    npm run dev                    # http://localhost:3000
    npm run build && npm start

With no Google values set, the site shows the sample products in `data/sample-products.json`, and checkout still opens WhatsApp (orders just aren't recorded).

## How ordering works
1. Customer adds pieces to the cart and taps **Place your order**, then fills name, mobile, address.
2. `POST /api/order` validates everything. Only product slug and quantity are trusted from the browser; **prices and availability always come from the product sheet**.
3. The order is appended to the Orders sheet with an ID like `YZ-4F8K2` and status `New`.
4. WhatsApp opens to **+91 88928 89141** with the order ID and details pre-filled. The customer must tap send.
5. You confirm availability on WhatsApp, share UPI/payment details, then change the **status** cell. The customer can follow it at `/order/YZ-4F8K2`.

Nothing is charged on the website. There is no payment gateway.

## Set up Google Sheets
1. Google Cloud Console: create a project, enable **Google Sheets API**, create a **service account**, download its JSON key. Put its `client_email` and `private_key` in `.env.local`.
2. **Products sheet**: a tab named `Products`, shared with the service account as *Viewer*. Put its ID in `GOOGLE_SHEET_ID`.
3. **Orders sheet**: a *separate* spreadsheet with a tab named `Orders`, shared with the service account as *Editor*. Put its ID in `GOOGLE_ORDERS_SHEET_ID`. Keeping it separate means the product sheet's access stays read-only.
4. Both sheets stay private. Never make either public.

### Products columns (row 1, exactly these)
name, slug, collection (Contemporary/Heritage), tier (Objects/Sculptures/Statements), space (comma list: Living Room, Entryway, Study, Shelf & Desk), status (live/draft/sold out), tagline, description, inspiration, price, fulfilment (Ready to ship/Made to order/Limited edition), lead_time_days, edition_size, edition_claimed, stock, material, finish, dimensions, weight, care, hero_image, gallery_images (comma-separated URLs), model_url, featured (yes/no)

Draft rows are hidden. Changes appear within about 5 minutes.

### Orders columns (row 1, exactly this order, A to N)
order_id, created_at, status, name, phone, email, address, city, state, pincode, items, total_inr, fulfilment, notes

Tip: add a dropdown on the `status` column (Data > Data validation) with: New, Confirmed, Paid, In production, Shipped, Delivered, Cancelled.
Optional: `docs/orders-email-alert.gs` emails you on each new order (Apps Script, free). Untested; try one test order.

## Things you must do by hand (the sheet can't do these)
- **Limited editions:** when you confirm an order for a numbered piece, raise `edition_claimed` (and lower `stock` for ready-to-ship pieces) in the Products sheet. The site checks these numbers at order time but does not update them. Two orders placed at nearly the same moment can both pass, so confirm each one before accepting payment.
- **Chase orders with no WhatsApp message.** Customers sometimes don't tap send. Any `New` row with no chat from that number is worth a message.
- **GST invoices** for each paid order (confirm HSN code and rate with your CA).

## Known limits
- The order write to Google Sheets has been built to Google's documented API but **not tested against a real sheet** (no credentials in the build environment). Place a test order after connecting and check the row appears. If the write fails, the customer still reaches WhatsApp and the order text still arrives.
- Rate limiting is per server instance and best-effort. On serverless hosting treat it as a speed bump.
- Pincode delivery estimate is a placeholder (lead time + 4 days); connect a courier API later.
- Commission form uses `mailto:`; replace with a server action later.
- Not yet done: shipping, returns and privacy pages (DPDP Act); real product photography; a Lighthouse performance audit; a security review; testing in browsers other than Chromium.
- Hosting: check your host's free-plan terms allow commercial use (Vercel's free plan is meant for non-commercial use; Cloudflare Pages and Netlify have free tiers).

## Design notes (retro / Chola street theme)
- Home opens on a scroll-driven "east gate at dusk" scene (`components/JourneyHero.tsx`, `components/Skyline.tsx`): pure SVG. Far layers drift slower than near ones as you scroll; a bullock cart, birds and lamp flicker animate in CSS. All motion is disabled for visitors with "reduce motion" set.
- Fonts are self-hosted via `@fontsource` (IM Fell English, Spectral, Noto Serif Tamil): no Google Fonts request.
- Product photos are cropped into an arched niche (`.card .art` in `app/globals.css`). Shoot with the subject centred and headroom above.
- Money and form numbers use the body font because IM Fell's old-style numerals read poorly.
- Header uses `public/logo-mark.png` (the bird-harp only, transparent). The full logo is `public/logo.png`.
