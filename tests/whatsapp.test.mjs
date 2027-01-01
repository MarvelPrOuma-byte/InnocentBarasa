import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import ts from "typescript";

async function loadTypeScriptModule(path, replacements = []) {
  let source = await readFile(new URL(path, import.meta.url), "utf8");
  for (const [pattern, replacement] of replacements) source = source.replaceAll(pattern, replacement);
  const compiled = ts.transpileModule(source, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ES2022 },
  }).outputText;
  return import(`data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`);
}

const whatsapp = await loadTypeScriptModule("../src/lib/whatsapp.ts");
const { site } = await loadTypeScriptModule("../src/data/site.ts", [
  ["import.meta.env.SITE", '"https://example.vercel.app"'],
  ["import.meta.env.PUBLIC_CONTACT_FORM_ENABLED", '"false"'],
  ["import.meta.env.PUBLIC_TURNSTILE_SITE_KEY", '""'],
]);

test("builds the default WhatsApp URL with a normalized international number", () => {
  assert.equal(site.url, "https://example.vercel.app");
  assert.equal(site.whatsapp.phoneNumber, "254759541736");
  assert.equal(site.whatsapp.baseUrl, "https://wa.me/254759541736");
  const href = whatsapp.createWhatsAppUrl(site.whatsapp.baseUrl, site.whatsapp.defaultMessage);
  const url = new URL(href);
  assert.equal(url.origin + url.pathname, "https://wa.me/254759541736");
  assert.equal(url.searchParams.get("text"), site.whatsapp.defaultMessage);
  assert.match(url.searchParams.get("text"), /^Hello Innocent Barasa, I visited your website and would like to enquire about your services\.$/);
});

test("creates a contextual message and encoded link for a service", () => {
  const serviceTitle = "Graphic Design & Branding";
  const message = whatsapp.createServiceWhatsAppMessage(serviceTitle);
  const href = whatsapp.createWhatsAppUrl(site.whatsapp.baseUrl, message);
  const url = new URL(href);
  assert.equal(
    url.searchParams.get("text"),
    "Hello Innocent Barasa, I am interested in your Graphic Design & Branding services.\nI would like to discuss a project.",
  );
  assert.equal(href, `${site.whatsapp.baseUrl}?text=${encodeURIComponent(message)}`);
});
