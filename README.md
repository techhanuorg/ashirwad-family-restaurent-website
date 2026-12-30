# Aashirwad Family Restaurant Website

Standalone React, TypeScript and Vite website. All website source files and local images are included in this folder.

## Run locally

Install Node.js 20.19+ or 22.12+, then open a terminal in this folder.

```sh
npm install
npm run dev
```

Open the local address printed in the terminal.

## Build for hosting

```sh
npm run build
```

Upload the contents of `dist/` to a static hosting service. For services that build from source, use `npm run build` as the build command and `dist` as the publish directory. Configure single-page routing so paths such as `/order` and `/privacy-policy` serve `index.html`. A Netlify/Cloudflare Pages compatible redirects file is included.

## Edit the website

- `src/RestaurantHome.tsx` contains the homepage.
- `src/restaurant-home.css` contains the design and responsive styles.
- `src/restaurant-config.ts` contains the address, WhatsApp number and sample menu.
- `src/MenuPage.tsx` contains the full menu view.
- `src/GuestPolicies.tsx` contains draft policies and cookie choices.
- `public/restaurant/` and `public/dishes/` contain images and fonts.

Before publishing, confirm the WhatsApp number, menu, opening hours and address with the restaurant. Replace the illustrative photos with the restaurant's approved photos and have the owner review the policy drafts.

## Scope

This is an independent frontend. Table requests open WhatsApp for the visitor to send. The website does not include a POS server, payment processing, or automatic database synchronization. Those require the separate backend and integration.

Illustrative restaurant and food photography is from Unsplash.

## Search visibility

The production build pre-renders the homepage, menu, visit guide, bilingual FAQ and policy pages as HTML. It adds page titles, descriptions, social previews, and Restaurant structured data.

Before the final build, put the public domain in `site-url.txt` on one line, for example `https://your-real-domain.com`, or set the build environment variable `SITE_URL` to that origin. This generates canonical URLs, `sitemap.xml`, and a sitemap reference in `robots.txt`. Without a domain these URL-dependent files and tags are omitted.

After publishing, verify the domain in Google Search Console and submit `https://your-real-domain.com/sitemap.xml`. Check the Google Business Profile for the same business name, address, hours and website link. Add approved real photos and the confirmed menu. Ask genuine diners for honest reviews.

Suggested local search themes include “family restaurant in Bahraich”, “restaurant near Kisan PG College Bahraich”, “Aashirwad restaurant menu” and “बहराइच फैमिली रेस्टोरेंट”. Use them naturally where relevant. Confirm location, hours, menu and service details before publishing.

Search rankings and AI mentions cannot be guaranteed. Monitor actual queries and clicks in Search Console and update useful information as the restaurant changes.
