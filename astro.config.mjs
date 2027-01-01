import { defineConfig } from "astro/config";
import vercel from "@astrojs/vercel";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";

const configuredSiteUrl = process.env.PUBLIC_SITE_URL?.trim();
const vercelDeploymentHost =
  process.env.VERCEL_ENV === "production"
    ? process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim() || process.env.VERCEL_URL?.trim()
    : process.env.VERCEL_URL?.trim() || process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
const vercelDeploymentUrl = vercelDeploymentHost
  ? new URL(
      vercelDeploymentHost.startsWith("http")
        ? vercelDeploymentHost
        : `https://${vercelDeploymentHost}`,
    ).origin
  : undefined;

if (process.env.VERCEL === "1" && !configuredSiteUrl && !vercelDeploymentUrl) {
  throw new Error("Vercel did not provide a deployment URL. Set PUBLIC_SITE_URL to the deployed site origin.");
}

const siteUrl = new URL(configuredSiteUrl || vercelDeploymentUrl || "http://localhost:4321");
if (
  !["https:", "http:"].includes(siteUrl.protocol) ||
  siteUrl.username ||
  siteUrl.password ||
  siteUrl.pathname !== "/" ||
  siteUrl.search ||
  siteUrl.hash ||
  (process.env.VERCEL === "1" && siteUrl.protocol !== "https:")
) {
  throw new Error("PUBLIC_SITE_URL or Vercel's deployment URL must be a secure, absolute origin without a path, query, or fragment.");
}

export default defineConfig({
  site: siteUrl.origin,
  output: "static",
  adapter: vercel(),
  integrations: [sitemap()],
  vite: {
    plugins: [tailwindcss()],
  },
});
