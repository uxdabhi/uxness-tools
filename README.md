# UXness Tools V1.0 release candidate

Static, responsive site with five independent, search-indexable calculator pages. No dependencies or accounts. The Node build script generates reusable static HTML, so GitHub Pages can publish directly from main/root. JavaScript formulas are isolated in assets/calculations.js.

## Preview locally
Serve the repo folder with `python3 -m http.server 8000`, then visit http://localhost:8000.
The static output is already generated. To regenerate after editing the page registry run `node source/build.mjs`.

## Launch checklist
1. Review and approve statistical methods, copy, brand and privacy text. The owner-supplied orange logo is preserved in assets/uxness-logo.webp; header and footer render it in black and white via CSS so the original letterforms remain intact. The supplied orange logo is used as the favicon. An AI-generated monochrome image alternative is included in assets/uxness-logo-monochrome.png; approve before using it in other brand contexts.
2. Create a new website in Umami (UXness Tools, tools.uxness.in). Put the tracking script's HTTPS URL and website ID in assets/config.js. Never add passwords or API keys. The optional analytics prompt loads Umami only on consent; events contain the tool slug and placement only. Review privacy and consent configuration before enabling.
3. Create public GitHub repo uxness-tools. Upload all files and folders including .nojekyll to main. Do not upload the enclosing directory. Enable Settings → Pages → Deploy from a branch → main → /(root). Check the published repo URL.
4. Verify uxness.in in the GitHub owner/organisation Settings → Pages using the exact challenge TXT record. Keep the TXT record.
5. In repo Settings → Pages save custom domain tools.uxness.in. Add the GoDaddy CNAME: Name tools, Value YOUR_GITHUB_OWNER.github.io, TTL default. Do not change Blogger, apex, www, MX, or other records. No URL forwarding or wildcard.
6. Once GitHub DNS checks pass, enable Enforce HTTPS. DNS and TLS provisioning may delay launch. Verify all URLs, formula behavior, Umami events, privacy choice and main Blogger site.
7. Submit https://tools.uxness.in/sitemap.xml via Search Console and add a link from the main UXness site.

Official docs:
- https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages
- https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site
- https://www.godaddy.com/help/add-a-cname-record-19236
- https://docs.umami.is/docs/collect-data
- https://docs.umami.is/docs/track-events

## Tests
`node source/test.cjs`
