# Wax On Wheels: Website Demo

Built on spec by tsKaizen, using the same design scheme as the Patty's Detail demo. Every price, service, phone number and photo comes from the current Wax On Wheels site. The logo is cut from their own header banner, and the red and yellow are sampled from it.

Live: https://tskaizen.github.io/WaxonWheels/

| Page | File |
|---|---|
| Home | index.html |
| Detailing & Plans | detailing.html |
| Paint & Headlights | paint-headlights.html |
| RV & Horse Trailers | rv-trailers.html |
| Boats & Motorcycles | boats-motorcycles.html |
| Ceramic Coating & Wax | ceramic.html (pricing to be confirmed by the owner) |
| Gallery | gallery.html |
| Our Company | our-company.html |
| Gift Certificates | gift-certificates.html |
| Contact / Schedule Appointment | contact.html |

`detailing-services.html` forwards old links (including #anchors) to the new pages.

## Before launch

- The quote form posts to Formspree. Create the form, then replace `REPLACE_ME` in `data-endpoint` on the form in `contact.html` with the form ID. Until then it falls back to the visitor's email app.
- The old build used `trailer.jpg`, which shows a different company's trailer ("Watch It Sparkle"). It is no longer used.
- Confirm prices are still current with the owner.

## Old-URL redirects

The previous WordPress site (waxonwheels.com) had 20 indexed URLs such as `/services/ultimate-wash/` and `/contact/`. Each now has a small redirect page at the same path (`services/ultimate-wash/index.html`, etc.) that forwards to the matching new page, so existing Google links and listings keep working after the DNS switch. `canonical` on each points at the new page; update that host with the rest of the URLs when the real domain is set.
