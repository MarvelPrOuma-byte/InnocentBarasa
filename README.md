# Innocent Barasa

Static-first personal brand and professional services website for **INNOCENT BARASA — Leadership & Innovation Expert**.

## Stack and architecture

- Astro with TypeScript and static prerendering.
- Tailwind CSS v4 through its Vite plugin, with project-specific editorial styles in `src/styles/global.css`.
- Astro Content Collections for typed insight and portfolio records.
- `@astrojs/sitemap` generates the XML sitemap at build time.
- `@astrojs/vercel` serves the static site and the optional on-demand `/api/contact` route.
- No client-side framework; browser JavaScript is limited to the accessible insight category filter and contact-form submission.

The supplied official logo and portrait are preserved as root-level originals and copied unchanged into `public/images/`. The public site uses the official logo and the same authentic portrait throughout. Portfolio and speaking examples stay unpublished until genuine project details are available.

## Local development

Requirements: Node.js 22.23.4+ and npm.

```sh
npm install
npm run dev
```

Check types/content, build, test, and audit dependencies:

```sh
npm run check
npm run build
npm test
npm audit
```

`npm test` checks the generated HTML for required routes, unique page titles/descriptions, canonical URLs, main landmarks, H1 headings, parseable JSON-LD, local links, `robots.txt`, the generated sitemap, and the disabled contact experience. Run it after `npm run build`.

## Deploy to Vercel

The custom domain `innocentbarasa.com` has not been purchased or connected. Use the temporary `.vercel.app` URL assigned by Vercel; do not configure a custom domain yet.

1. Import the GitHub repository into Vercel and select a project name. Vercel assigns the deployment URL.
2. Confirm the framework preset is **Astro**, the build command is `npm run build`, and Node.js is 22.23.4 or later.
3. Leave the output directory at Vercel's framework default. The Astro adapter writes `.vercel/output`; do not set the output directory to `dist`.
4. Keep Vercel system environment variables enabled. For production, Astro uses `VERCEL_PROJECT_PRODUCTION_URL`; preview builds use `VERCEL_URL`. Vercel supplies these hostnames without a scheme and the configuration adds HTTPS. `PUBLIC_SITE_URL` is an optional absolute-origin override. Local builds use `http://localhost:4321`.
5. The 20 website pages remain statically prerendered. The optional contact endpoint is an on-demand Astro API route, so it does not rely on Cloudflare Pages Functions.
6. Verify the assigned `.vercel.app` URL, page metadata, sitemap, `robots.txt`, structured data, images, and contact fallback. Do not add `innocentbarasa.com` until it has been purchased and its DNS is under your control.

Official references: [Astro on Vercel](https://docs.astro.build/en/guides/deploy/vercel/) · [Astro Vercel adapter](https://docs.astro.build/en/guides/integrations-guide/vercel/) · [Vercel system environment variables](https://vercel.com/docs/environment-variables/system-environment-variables) · [Vercel response headers](https://vercel.com/docs/project-configuration).

## Contact delivery

The contact form stays disabled unless both public build settings and every server-side delivery setting are present. Visitors can contact Innocent using the email and WhatsApp links. The `/api/contact` Astro endpoint independently checks the feature flag, Turnstile site key, server secrets, sender, and recipient before attempting delivery.

Resend can send while the website uses a `.vercel.app` hostname: email-sending-domain verification is separate from the website hostname. Resend requires a sender domain you own and have verified. Its `onboarding@resend.dev` address is restricted to account testing and is not a public-contact-form sender.

To enable public enquiries later:

1. Add the deployed Vercel hostname to the Turnstile widget's allowed hostnames.
2. Own and verify a sender domain in Resend and choose a sender address on that domain.
3. Add the following values to the Vercel environment where the form will be enabled:
   - Build and runtime: `PUBLIC_CONTACT_FORM_ENABLED=true` and `PUBLIC_TURNSTILE_SITE_KEY`.
   - Server-only: `TURNSTILE_SECRET_KEY`, `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, and `CONTACT_EMAIL`.
   - Optional `ALLOWED_ORIGIN` set to one exact HTTPS origin. If omitted, the endpoint validates against the request's current origin.
4. Redeploy, complete the Turnstile check, submit a real low-risk enquiry, and confirm receipt before advertising the form as active.

The handler validates input, verifies Turnstile, checks the request origin, uses a honeypot, and sends plain-text email through Resend. It does not store submissions. Keep API keys and Turnstile secrets in Vercel's server-side environment variables. See [Resend verified domains](https://resend.com/docs/dashboard/domains/introduction) and [Resend testing restrictions](https://resend.com/docs/knowledge-base/403-error-resend-dev-domain).

After purchasing the custom domain, add it to Vercel and Turnstile, set `PUBLIC_SITE_URL` and (if used) `ALLOWED_ORIGIN` to its exact HTTPS origin, and redeploy. The `.vercel.app` URL can remain available.

## Content management

Insights live in `src/content/insights/` as Markdown files and are validated by the collection schema in `src/content.config.ts`. Use the required frontmatter fields and ISO dates. `related` refers to other insight filenames without the `.md` suffix.

Portfolio entries use the typed `portfolio` collection in `src/content/portfolio/`. Add an entry only when the project description, contribution, deliverables, outcomes, image rights, and external links are verified. No sample project has been added.

Sanity is not configured. The site uses Astro collections directly and does not include unused CMS dependencies.

## Brand assets and social profiles

- Original image files remain unchanged at the project root: `logoib.png` and `ib profile.jpeg`.
- Their exact public copies are `public/images/logoib.png` and `public/images/ib profile.jpeg`; responsive logo WebP derivatives are used where supported.
- `public/favicon-32.png` and `public/apple-touch-icon.png` are proportionally derived from the official logo.
- The 1200×630 Open Graph image at `public/images/social-card.png` uses the official logo and brand identity.
- The homepage and About page use the same portrait with descriptive alternative text and intrinsic dimensions.
- The five social profile URLs and accessible labels are configured in `src/data/site.ts`.
- WhatsApp details are centralized in `src/data/site.ts`; `src/lib/whatsapp.ts` builds encoded default and service-specific links.

## Security and privacy

Vercel response headers are configured in `vercel.json`. `.gitignore` excludes local environment files, Vercel state, dependency/build output, and common private-key files. The contact handler returns visitor-friendly errors, does not log or save submitted messages, and requires all delivery settings before sending.

Set `CONTACT_EMAIL` only to a mailbox authorised to receive these enquiries. Consider a published privacy notice before collecting enquiries at scale.
