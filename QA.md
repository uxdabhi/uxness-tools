# V1.0 release candidate QA — branded build
- 23 formula and boundary assertions: pass for all five calculators.
- Eight static pages: HTML metadata, headings, form labels, logo image references, JSON-LD, internal file links and sitemap XML pass.
- Local static HTTP routes: pass.
- Desktop Chrome rendered preview: visually checked homepage, sample size form, result and resource sidebar. Verified actual logo renders in monochrome and navigation among all five calculators works.
- Browser smoke-test outputs: sample size 370 at N=10,000; Wilson CI 50.20%–69.06% at 60/100; SUS 50.0/100 for all neutral ratings; survey response rate 30%; A/B test significant with 30% relative lift (A 10%, B 13%, p≈0.0355).
- Reset hides result; Copy result button reported success, but the cloud-browser clipboard read did not independently confirm the copied text. Retest clipboard on the published HTTPS site.
- Responsive CSS has 850px and 580px breakpoints. A true mobile-viewport and full keyboard/accessibility audit remain outstanding.
- Remaining release gates: owner brand, copy and methodology review, mobile and clipboard checks, Umami website configuration and real end-to-end analytics verification, production DNS and HTTPS, Search Console.
