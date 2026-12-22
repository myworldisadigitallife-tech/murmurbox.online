# SEO + deployment checklist

1. The supplied folder contains the ear/soundwave logo and two Smart Hearing Box concept images, not the four MurmurBox JPGs named in the brief. The site uses the supplied images with visible notices that their depicted product details are unverified. Replace them with approved MurmurBox product photos when available; retain meaningful `alt`, intrinsic `width` and `height`, eager loading for the hero, and lazy loading for below-the-fold imagery.
2. Verify each product statement against the final product; replace `[TBD]` only with confirmed information.
3. Confirm the final selling price. The displayed $79 is an example placeholder, not a live offer.
4. Connect an actual checkout only after pricing, stock, taxes, shipping, payment, and returns are ready. The current checkout button is a non-functional placeholder linking to `#shop`.
5. Complete and legally review the privacy policy and terms placeholders, including company address, contact email, effective dates, and applicable jurisdiction.
6. Confirm the accessibility information with the product team. Do not claim hearing-aid, cochlear-implant, amplification, or medical-device capabilities unless verified.
7. Check keyboard navigation, visible focus, heading order, contrast, zoom/reflow, and reduced-motion behavior at desktop and mobile sizes; target WCAG 2.2 AA.
8. Test all relative page links and verify the four HTML pages and stylesheet load without errors.
9. Configure the domain DNS for GitHub Pages, preserve the `CNAME` file, enable HTTPS, and publish the site.
10. Validate `sitemap.xml`, `robots.txt`, canonical URLs, Open Graph/Twitter metadata, and the Organization/Product JSON-LD; then submit the sitemap in Google Search Console and monitor indexing.
11. Before publishing the contact form, deploy `contact-worker/` to Cloudflare Workers on `api.murmurbox.online`. This custom domain requires the domain to be managed in the Cloudflare account used to deploy the Worker.
    - Run `npx wrangler login`, then `npx wrangler secret put DEVICE_NOTIFICATION_DEVICE_SECRET --config contact-worker/wrangler.toml` and `npx wrangler deploy --config contact-worker/wrangler.toml`.
    - Generate the secret locally with `openssl rand -hex 32` and enter it at the Wrangler prompt. Keep it private; never use the public device ID (`murmurbox.online`) as the secret or add the secret to site code.
    - Verify a test inquiry appears in the device activity feed. The form only saves to the feed; it does not send an email or automatic reply.
    - The current authoritative nameservers are `dns1.registrar-servers.com` and `dns2.registrar-servers.com`. Before switching the registrar to the Cloudflare nameservers shown in the zone Overview, confirm Cloudflare DNS has the GitHub Pages apex A records (`185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`) and the `www` CNAME (`myworldisadigitallife-tech.github.com`). Keep those website records DNS-only; Cloudflare creates the API Worker DNS record when its custom domain is attached.
