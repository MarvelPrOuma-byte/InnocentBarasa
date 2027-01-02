import { existsSync, readFileSync, readdirSync } from "node:fs";
import { extname, join, resolve } from "node:path";

const dist = resolve("dist");
const staticRoot = existsSync(join(dist, "client")) ? join(dist, "client") : dist;
const vercelHost =
  process.env.VERCEL_ENV === "production"
    ? process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim() || process.env.VERCEL_URL?.trim()
    : process.env.VERCEL_URL?.trim() || process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
const vercelOrigin = vercelHost
  ? new URL(vercelHost.startsWith("http") ? vercelHost : `https://${vercelHost}`).origin
  : undefined;
const siteOrigin = new URL(process.env.PUBLIC_SITE_URL?.trim() || vercelOrigin || "http://localhost:4321").origin;
if (!existsSync(dist)) {
  console.error("Build output not found. Run `npm run build` before `npm test`.");
  process.exit(1);
}

const htmlFiles = [];
function walk(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const file = join(directory, entry.name);
    if (entry.isDirectory()) walk(file);
    else if (extname(file) === ".html") htmlFiles.push(file);
  }
}
walk(staticRoot);

const errors = [];
const titles = new Set();
const descriptions = new Set();
const routePaths = new Set();

for (const file of htmlFiles) {
  const html = readFileSync(file, "utf8");
  const relative = file.slice(staticRoot.length).replaceAll("\\", "/");
  const route = relative.endsWith("/index.html") ? `${relative.slice(0, -10)}` : relative;
  routePaths.add(route || "/");
  const title = html.match(/<title>([\s\S]*?)<\/title>/i)?.[1]?.trim();
  const description = html.match(/<meta name="description" content="([^"]*)"/i)?.[1];
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/i)?.[1];
  if (!title) errors.push(`${relative}: missing title`);
  else if (titles.has(title)) errors.push(`${relative}: duplicate title "${title}"`);
  else titles.add(title);
  if (!description?.trim()) errors.push(`${relative}: missing description`);
  else if (descriptions.has(description)) errors.push(`${relative}: duplicate description`);
  else descriptions.add(description);
  if (!canonical) errors.push(`${relative}: missing canonical URL`);
  else if (new URL(canonical).origin !== siteOrigin) errors.push(`${relative}: canonical URL does not use ${siteOrigin}`);
  const openGraphUrl = html.match(/<meta property="og:url" content="([^"]*)"/i)?.[1];
  if (openGraphUrl && new URL(openGraphUrl).origin !== siteOrigin) {
    errors.push(`${relative}: Open Graph URL does not use ${siteOrigin}`);
  }
  if (!/<main id="main-content"/.test(html)) errors.push(`${relative}: missing main landmark`);
  if (!/<h1(?:\s|>)/.test(html)) errors.push(`${relative}: missing H1`);

  for (const [, json] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)) {
    try {
      JSON.parse(json.replaceAll("&quot;", '"').replaceAll("&amp;", "&"));
    } catch {
      errors.push(`${relative}: invalid JSON-LD`);
    }
  }

  for (const [, link] of html.matchAll(/(?:href|src)="(\/[^"#]*)"/g)) {
    const pathname = decodeURIComponent(link.split(/[?#]/)[0]);
    if (pathname === "/") continue;
    const direct = join(staticRoot, pathname);
    const asPage = join(staticRoot, pathname, "index.html");
    const asHtml = pathname.endsWith(".html") ? direct : null;
    if (!existsSync(direct) && !existsSync(asPage) && !(asHtml && existsSync(asHtml))) {
      errors.push(`${relative}: missing internal destination ${pathname}`);
    }
  }

  for (const [, srcset] of html.matchAll(/srcset="([^"]+)"/g)) {
    for (const candidate of srcset.split(",")) {
      const source = candidate.trim().split(/\s+/)[0];
      const pathname = decodeURIComponent(source.split(/[?#]/)[0]);
      if (!existsSync(join(staticRoot, pathname))) errors.push(`${relative}: missing responsive image ${pathname}`);
    }
  }

  for (const [imageTag] of html.matchAll(/<img\b[^>]*>/gi)) {
    if (!/\balt="[^"]+"/i.test(imageTag)) errors.push(`${relative}: image missing alternative text`);
    if (!/\bwidth="\d+"/i.test(imageTag) || !/\bheight="\d+"/i.test(imageTag)) {
      errors.push(`${relative}: image missing intrinsic dimensions`);
    }
  }

  if (relative === "/index.html") {
    const profiles = [
      ["LinkedIn", "https://www.linkedin.com/in/innocentbarasa"],
      ["Instagram", "https://www.instagram.com/innocent_barasa/"],
      ["TikTok", "https://www.tiktok.com/@innocent_barasa"],
      ["YouTube", "https://www.youtube.com/@InnocentBarasa-d6v"],
      ["X", "https://x.com/InnocentBa22560"],
    ];
    for (const [platform, url] of profiles) {
      if (!html.includes(`href="${url}"`)) errors.push(`Homepage footer is missing ${platform} profile link`);
      if (!html.includes(`aria-label="Visit Innocent Barasa on ${platform}"`)) {
        errors.push(`Homepage footer is missing the accessible ${platform} label`);
      }
      if (!new RegExp(`<a\\b(?=[^>]*href="${url.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}")(?=[^>]*target="_blank")(?=[^>]*rel="noopener noreferrer")[^>]*>`).test(html)) {
        errors.push(`Homepage ${platform} profile link must open safely in a new tab`);
      }
    }
    if (!html.includes('href="mailto:innocentbarasa292@gmail.com"')) errors.push("Homepage footer is missing the mailto link");
    if (!html.includes("https://wa.me/254181142203?text=")) errors.push("Homepage is missing the WhatsApp CTA link");
    if ((html.match(/aria-label="Visit Innocent Barasa on /g) ?? []).length !== 5) {
      errors.push("Homepage footer must render exactly five social profile icons");
    }
  }

  if (relative === "/services/graphic-design-branding/index.html") {
    const whatsappLinks = [...html.matchAll(/href="(https:\/\/wa\.me\/[^"]+)"/g)]
      .map(([, href]) => href.replaceAll("&amp;", "&"));
    const hasServiceMessage = whatsappLinks.some((href) =>
      new URL(href).searchParams.get("text")?.includes("Graphic Design & Branding services."),
    );
    if (!hasServiceMessage) errors.push("Graphic Design service page is missing its contextual WhatsApp message");
  }

  if (relative === "/contact/index.html") {
    const formShouldBeEnabled =
      process.env.PUBLIC_CONTACT_FORM_ENABLED === "true" &&
      Boolean(process.env.PUBLIC_TURNSTILE_SITE_KEY?.trim());
    const hasContactForm = /<form\b[^>]*id="contact-form"/.test(html);
    if (formShouldBeEnabled && !hasContactForm) {
      errors.push("Contact page must render the form when Turnstile is explicitly configured and enabled");
    }
    if (!formShouldBeEnabled) {
      if (hasContactForm) errors.push("Contact form must not be rendered until delivery is explicitly configured and enabled");
      if (/Secure form delivery|Cloudflare Turnstile|email delivery are configured/i.test(html)) {
        errors.push("Contact page must not show technical delivery configuration details to visitors");
      }
      if (!html.includes(">Send an Email")) errors.push("Contact page must provide a Send an Email call to action");
      if (!html.includes('href="mailto:innocentbarasa292@gmail.com?subject=')) {
        errors.push("Contact page must link the email call to action to the configured contact address");
      }
    }
  }
}

const requiredRoutes = [
  "/",
  "/about/",
  "/services/",
  "/services/leadership-governance-consultancy/",
  "/services/graphic-design-branding/",
  "/services/website-digital-solutions/",
  "/services/public-speaking-event-moderation/",
  "/services/nursing-coaching-academic-resources/",
  "/services/social-media-digital-marketing/",
  "/services/strategic-partnerships-event-collaboration/",
  "/services/personal-career-development/",
  "/portfolio/",
  "/insights/",
  "/insights/ideas-need-room-to-be-tested/",
  "/insights/leadership-begins-with-listening/",
  "/insights/small-steps-build-professional-confidence/",
  "/speaking/",
  "/impact/",
  "/contact/",
  "/404.html",
];
for (const route of requiredRoutes) {
  if (!existsSync(join(staticRoot, route))) errors.push(`Missing required page: ${route}`);
}

for (const asset of [
  "/images/logoib.png",
  "/images/logoib-128.webp",
  "/images/logoib-256.webp",
  "/images/ib profile.jpeg",
  "/images/social-card.png",
  "/favicon-32.png",
  "/apple-touch-icon.png",
]) {
  if (!existsSync(join(staticRoot, asset))) errors.push(`Missing brand asset: ${asset}`);
}

if (!existsSync(join(staticRoot, "robots.txt"))) {
  errors.push("Missing robots.txt");
} else if (!readFileSync(join(staticRoot, "robots.txt"), "utf8").includes(`Sitemap: ${siteOrigin}/sitemap-index.xml`)) {
  errors.push(`robots.txt does not reference the sitemap for ${siteOrigin}`);
}
if (!existsSync(join(staticRoot, "sitemap-index.xml"))) {
  errors.push("Missing sitemap-index.xml");
} else if (!readFileSync(join(staticRoot, "sitemap-index.xml"), "utf8").includes(siteOrigin)) {
  errors.push(`Sitemap does not use ${siteOrigin}`);
}

const vercelOutputConfig = resolve(".vercel/output/config.json");
if (!existsSync(vercelOutputConfig)) {
  errors.push("Missing Vercel Build Output API configuration");
} else {
  const config = JSON.parse(readFileSync(vercelOutputConfig, "utf8"));
  const contactRoute = config.routes?.find((route) => route.src?.includes("/api/contact"));
  if (contactRoute?.dest !== "_render") {
    errors.push("Vercel output must route /api/contact to the Astro server function");
  }
}

if (errors.length > 0) {
  console.error(`Site checks failed (${errors.length}):\n- ${errors.join("\n- ")}`);
  process.exit(1);
}

console.log(`Site checks passed: ${htmlFiles.length} HTML pages use ${siteOrigin} for SEO, have unique metadata, valid JSON-LD and working local destinations.`);
