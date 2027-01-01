import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import ts from "typescript";

const source = await readFile(new URL("../src/lib/contact-handler.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ES2022 },
}).outputText;
const { handleContactPost } = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`);

const deploymentOrigin = "https://example.vercel.app";
const configuredEnvironment = {
  PUBLIC_CONTACT_FORM_ENABLED: "true",
  PUBLIC_TURNSTILE_SITE_KEY: "turnstile-site-key",
  TURNSTILE_SECRET_KEY: "turnstile-secret",
  RESEND_API_KEY: "resend-secret",
  RESEND_FROM_EMAIL: "website@sender.example",
  CONTACT_EMAIL: "innocentbarasa292@gmail.com",
};

function makeRequest(fields, origin = deploymentOrigin) {
  return new Request(`${deploymentOrigin}/api/contact`, {
    method: "POST",
    headers: {
      Origin: origin,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams(fields),
  });
}

function validFields(overrides = {}) {
  return {
    name: "Jordan Example",
    email: "jordan@example.com",
    organisation: "Example Group",
    service: "Leadership & Governance Consultancy",
    subject: "Leadership workshop enquiry",
    message: "I would like to discuss a leadership workshop for our emerging leaders.",
    "cf-turnstile-response": "valid-turnstile-token",
    ...overrides,
  };
}

test("rejects cross-origin submissions", async () => {
  const response = await handleContactPost(
    makeRequest(validFields(), "https://unexpected.example"),
    configuredEnvironment,
  );
  assert.equal(response.status, 403);
});

test("uses the current deployment origin unless an exact origin override is configured", async () => {
  const response = await handleContactPost(
    makeRequest(validFields({ email: "not-an-email" })),
    configuredEnvironment,
  );
  assert.equal(response.status, 400);

  const overriddenResponse = await handleContactPost(
    makeRequest(validFields({ email: "not-an-email" }), "https://future-domain.example"),
    { ...configuredEnvironment, ALLOWED_ORIGIN: "https://future-domain.example" },
  );
  assert.equal(overriddenResponse.status, 400);
});

test("reports unavailable delivery configuration without accepting the message", async () => {
  const response = await handleContactPost(makeRequest(validFields()), {});
  assert.equal(response.status, 503);
  const message = (await response.json()).message;
  assert.match(message, /email innocentbarasa292@gmail\.com directly/i);
  assert.doesNotMatch(message, /configuration|turnstile|resend|secret/i);
});

test("keeps delivery disabled unless the public form flag and site key are set", async (context) => {
  const originalFetch = globalThis.fetch;
  let fetchCalls = 0;
  globalThis.fetch = async () => {
    fetchCalls += 1;
    return Response.json({ success: true });
  };
  context.after(() => {
    globalThis.fetch = originalFetch;
  });

  for (const overrides of [
    { PUBLIC_CONTACT_FORM_ENABLED: "false" },
    { PUBLIC_TURNSTILE_SITE_KEY: "" },
  ]) {
    const response = await handleContactPost(
      makeRequest(validFields()),
      { ...configuredEnvironment, ...overrides },
    );
    assert.equal(response.status, 503);
  }
  assert.equal(fetchCalls, 0);
});

test("requires a sender address before enabling email delivery", async () => {
  const { RESEND_FROM_EMAIL: _senderEmail, ...environment } = configuredEnvironment;
  const response = await handleContactPost(makeRequest(validFields()), environment);
  assert.equal(response.status, 503);
  assert.match((await response.json()).message, /email innocentbarasa292@gmail\.com directly/i);
});

test("rejects invalid fields before contacting verification or email services", async (context) => {
  const originalFetch = globalThis.fetch;
  let fetchCalls = 0;
  globalThis.fetch = async () => {
    fetchCalls += 1;
    return new Response("unexpected", { status: 500 });
  };
  context.after(() => {
    globalThis.fetch = originalFetch;
  });

  const response = await handleContactPost(
    makeRequest(validFields({ email: "not-an-email" })),
    configuredEnvironment,
  );
  assert.equal(response.status, 400);
  assert.equal(fetchCalls, 0);
});

test("rejects a filled honeypot field", async (context) => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => {
    throw new Error("External services should not be called for a honeypot submission.");
  };
  context.after(() => {
    globalThis.fetch = originalFetch;
  });

  const response = await handleContactPost(
    makeRequest(validFields({ website: "spam" })),
    configuredEnvironment,
  );
  assert.equal(response.status, 400);
});

test("does not send an email when Turnstile rejects the submission", async (context) => {
  const originalFetch = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (input) => {
    calls.push(String(input));
    return Response.json({ success: false });
  };
  context.after(() => {
    globalThis.fetch = originalFetch;
  });

  const response = await handleContactPost(makeRequest(validFields()), configuredEnvironment);
  assert.equal(response.status, 400);
  assert.equal(calls.length, 1);
  assert.match(calls[0], /siteverify/);
});

test("verifies Turnstile and sends a valid enquiry through Resend", async (context) => {
  const originalFetch = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (input, init) => {
    calls.push({ url: String(input), init });
    if (String(input).includes("siteverify")) {
      return Response.json({ success: true });
    }
    return Response.json({ id: "email-id" });
  };
  context.after(() => {
    globalThis.fetch = originalFetch;
  });

  const response = await handleContactPost(
    makeRequest(validFields({ subject: "Workshop\r\nBcc: attacker@example.com" })),
    configuredEnvironment,
  );
  assert.equal(response.status, 200);
  assert.equal(calls.length, 2);
  assert.match(calls[0].url, /siteverify/);
  assert.match(calls[1].url, /api\.resend\.com\/emails/);
  const sentEmail = JSON.parse(calls[1].init.body);
  assert.equal(sentEmail.from, "Innocent Barasa Website <website@sender.example>");
  assert.equal(sentEmail.subject, "Website enquiry: Workshop Bcc: attacker@example.com");
  assert.doesNotMatch(sentEmail.subject, /[\r\n]/);
  assert.equal(sentEmail.reply_to, "jordan@example.com");
  assert.match(sentEmail.text, /leadership workshop/i);
});

test("reports email provider failure instead of claiming successful delivery", async (context) => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (input) => {
    if (String(input).includes("siteverify")) return Response.json({ success: true });
    return new Response("provider error", { status: 503 });
  };
  context.after(() => {
    globalThis.fetch = originalFetch;
  });

  const response = await handleContactPost(makeRequest(validFields()), configuredEnvironment);
  assert.equal(response.status, 502);
  const message = (await response.json()).message;
  assert.match(message, /couldn't send your enquiry/i);
  assert.doesNotMatch(message, /resend|api key|configuration/i);
});
