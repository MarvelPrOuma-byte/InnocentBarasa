export interface ContactEnvironment {
  PUBLIC_CONTACT_FORM_ENABLED?: string;
  PUBLIC_TURNSTILE_SITE_KEY?: string;
  ALLOWED_ORIGIN?: string;
  TURNSTILE_SECRET_KEY?: string;
  RESEND_API_KEY?: string;
  RESEND_FROM_EMAIL?: string;
  CONTACT_EMAIL?: string;
}

type ContactField = "name" | "email" | "organisation" | "service" | "subject" | "message";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const directContactMessage = "Please email innocentbarasa292@gmail.com directly.";
const allowedServices = new Set([
  "Leadership & Governance Consultancy",
  "Graphic Design & Branding",
  "Website & Digital Solutions",
  "Public Speaking & Event Moderation",
  "Nursing Coaching & Academic Resources",
  "Social Media & Digital Marketing",
  "Strategic Partnerships & Event Collaboration",
  "Personal & Career Development",
  "General enquiry",
]);

function jsonResponse(message: string, status: number): Response {
  return new Response(JSON.stringify({ message }), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

function formString(data: FormData, key: string): string {
  const value = data.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function isValid(fields: Record<ContactField, string>): boolean {
  return (
    fields.name.length >= 2 &&
    fields.name.length <= 100 &&
    fields.email.length <= 254 &&
    emailPattern.test(fields.email) &&
    fields.organisation.length <= 120 &&
    allowedServices.has(fields.service) &&
    fields.subject.length >= 3 &&
    fields.subject.length <= 150 &&
    fields.message.length >= 20 &&
    fields.message.length <= 4000
  );
}

async function verifyTurnstile(token: string, secret: string): Promise<boolean> {
  const body = new URLSearchParams({ secret, response: token });

  const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
    signal: AbortSignal.timeout(5000),
  });

  if (!response.ok) return false;
  const result: unknown = await response.json();
  return typeof result === "object" && result !== null && "success" in result && result.success === true;
}

export async function handleContactPost(request: Request, env: ContactEnvironment): Promise<Response> {
  if (
    env.PUBLIC_CONTACT_FORM_ENABLED !== "true" ||
    !env.PUBLIC_TURNSTILE_SITE_KEY?.trim()
  ) {
    return jsonResponse(`We couldn't accept your enquiry. ${directContactMessage}`, 503);
  }

  let allowedOrigin: string;
  try {
    const url = new URL(env.ALLOWED_ORIGIN?.trim() || new URL(request.url).origin);
    const isLocalOrigin = url.hostname === "localhost" || url.hostname === "127.0.0.1";
    if (
      url.username ||
      url.password ||
      url.pathname !== "/" ||
      url.search ||
      url.hash ||
      (url.protocol !== "https:" && !(isLocalOrigin && url.protocol === "http:"))
    ) {
      throw new Error("Origin must be a secure origin.");
    }
    allowedOrigin = url.origin;
  } catch {
    return jsonResponse(`We couldn't accept your enquiry. ${directContactMessage}`, 503);
  }

  const origin = request.headers.get("Origin");
  if (!origin || origin !== allowedOrigin) {
    return jsonResponse(`We couldn't accept your enquiry. ${directContactMessage}`, 403);
  }

  const turnstileSecret = env.TURNSTILE_SECRET_KEY?.trim();
  const resendApiKey = env.RESEND_API_KEY?.trim();
  const senderEmail = env.RESEND_FROM_EMAIL?.trim();
  const recipientEmail = env.CONTACT_EMAIL?.trim();
  if (
    !turnstileSecret ||
    !resendApiKey ||
    !senderEmail ||
    !emailPattern.test(senderEmail) ||
    !recipientEmail ||
    !emailPattern.test(recipientEmail)
  ) {
    return jsonResponse(`We couldn't accept your enquiry. ${directContactMessage}`, 503);
  }

  let data: FormData;
  try {
    data = await request.formData();
  } catch {
    return jsonResponse("The form submission could not be read. Please try again.", 400);
  }

  if (formString(data, "website")) {
    return jsonResponse("The form submission was rejected. Please try again.", 400);
  }

  const fields: Record<ContactField, string> = {
    name: formString(data, "name"),
    email: formString(data, "email"),
    organisation: formString(data, "organisation"),
    service: formString(data, "service"),
    subject: formString(data, "subject").replace(/[\r\n]+/g, " "),
    message: formString(data, "message"),
  };
  if (!isValid(fields)) {
    return jsonResponse("Please check the required fields and try again.", 400);
  }

  const token = formString(data, "cf-turnstile-response");
  if (!token) {
    return jsonResponse("Complete the spam protection check and try again.", 400);
  }

  try {
    const verified = await verifyTurnstile(token, turnstileSecret);
    if (!verified) return jsonResponse("We couldn't verify this enquiry. Please try again or email directly.", 400);
  } catch {
    return jsonResponse(`We couldn't verify this enquiry. ${directContactMessage}`, 502);
  }

  const text = [
    `Name: ${fields.name}`,
    `Email: ${fields.email}`,
    `Organisation: ${fields.organisation || "Not provided"}`,
    `Service of interest: ${fields.service}`,
    "",
    fields.message,
  ].join("\n");

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: `Innocent Barasa Website <${senderEmail}>`,
        to: [recipientEmail],
        reply_to: fields.email,
        subject: `Website enquiry: ${fields.subject}`,
        text,
      }),
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
      return jsonResponse(`We couldn't send your enquiry. ${directContactMessage}`, 502);
    }
  } catch {
    return jsonResponse(`We couldn't send your enquiry. ${directContactMessage}`, 502);
  }

  return jsonResponse("Thank you. Your enquiry has been sent.", 200);
}
