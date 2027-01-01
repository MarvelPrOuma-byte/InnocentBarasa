import type { APIRoute } from "astro";
import { handleContactPost } from "../../lib/contact-handler";

export const prerender = false;

export const POST: APIRoute = ({ request }) =>
  handleContactPost(request, {
    PUBLIC_CONTACT_FORM_ENABLED: process.env.PUBLIC_CONTACT_FORM_ENABLED,
    PUBLIC_TURNSTILE_SITE_KEY: process.env.PUBLIC_TURNSTILE_SITE_KEY,
    ALLOWED_ORIGIN: process.env.ALLOWED_ORIGIN,
    TURNSTILE_SECRET_KEY: process.env.TURNSTILE_SECRET_KEY,
    RESEND_API_KEY: process.env.RESEND_API_KEY,
    RESEND_FROM_EMAIL: process.env.RESEND_FROM_EMAIL,
    CONTACT_EMAIL: process.env.CONTACT_EMAIL,
  });
