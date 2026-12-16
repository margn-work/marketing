# Margn marketing

Use Node 24. Run npm ci and npm run dev, then open the printed URL. Stop with Ctrl+C. The homepage is pre-rendered by Astro. React handles navigation, the walkthrough and contact dialog. Only /api/leads needs a server function.

## Review
Run npm run build then npm test with Chrome installed. The tests intercept browser requests locally, simulate email delivery and write temporary screenshots. When ../margn-brand/dist/website exists they also compare the original page. No development server is left running.

## Launch on Vercel
Import this directory as an Astro project with the default output settings. The domain in metadata, robots and sitemap is https://margn.work. Enable Web Analytics for the project. Production builds include page analytics and a Lead submitted event after email acceptance. No form fields are attached to the event.

Set three server environment variables before deploying. RESEND_API_KEY needs sending access. LEAD_FROM is an address on a verified Resend domain. LEAD_TO is the monitored inbox. For local delivery tests export these in the shell before starting Astro. Keep them out of Git. With no configuration the endpoint returns 503 and the form retains entries. Requests go only to the team by email. There is no database, retry queue or automatic reply. Configure rate limits for POST /api/leads and verify delivery, reply address, analytics and privacy disclosures before directing traffic.

## Design
The page lives in src/components/Site.tsx. Walkthrough and LeadForm have their own components. The kit contains only the public artwork, type and tokens the site uses. Photos are generated editorial illustrations.
