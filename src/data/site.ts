export const site = {
  name: "INNOCENT BARASA",
  shortName: "Innocent Barasa",
  title: "Leadership & Innovation Expert",
  tagline: "Turning Ideas into Impact.",
  url: import.meta.env.SITE ?? "http://localhost:4321",
  email: "innocentbarasa292@gmail.com",
  shareTitle: "INNOCENT BARASA | Leadership & Innovation Expert",
  shareDescription:
    "Turning Ideas into Impact. Explore leadership, innovation, creative services, technology, education and purposeful collaboration.",
  assets: {
    logo: "/images/logoib.png",
    logoResponsive: "/images/logoib-128.webp 128w, /images/logoib-256.webp 256w",
    portrait: "/images/ib%20profile.jpeg",
    socialCard: "/images/social-card.png",
    favicon: "/favicon-32.png",
    appleTouchIcon: "/apple-touch-icon.png",
  },
  description:
    "Innocent Barasa is a Leadership & Innovation Expert empowering people and organisations through leadership, creativity, technology and purposeful collaboration.",
  contactFormEnabled:
    import.meta.env.PUBLIC_CONTACT_FORM_ENABLED === "true" &&
    Boolean(import.meta.env.PUBLIC_TURNSTILE_SITE_KEY),
  turnstileSiteKey: import.meta.env.PUBLIC_TURNSTILE_SITE_KEY ?? "",
  socialLinks: [
      {
        name: "LinkedIn",
        url: "https://www.linkedin.com/in/innocentbarasa",
        ariaLabel: "Visit Innocent Barasa on LinkedIn",
        icon: "linkedin",
        active: true,
      },
      {
        name: "Instagram",
        url: "https://www.instagram.com/innocent_barasa/",
        ariaLabel: "Visit Innocent Barasa on Instagram",
        icon: "instagram",
        active: true,
      },
      {
        name: "TikTok",
        url: "https://www.tiktok.com/@innocent_barasa",
        ariaLabel: "Visit Innocent Barasa on TikTok",
        icon: "tiktok",
        active: true,
      },
      {
        name: "YouTube",
        url: "https://www.youtube.com/@InnocentBarasa-d6v",
        ariaLabel: "Visit Innocent Barasa on YouTube",
        icon: "youtube",
        active: true,
      },
      {
        name: "X",
        url: "https://x.com/InnocentBa22560",
        ariaLabel: "Visit Innocent Barasa on X",
        icon: "x",
        active: true,
      },
  ],
    whatsapp: {
      displayNumber: "+254 181 142203",
      phoneNumber: "254181142203",
      baseUrl: "https://wa.me/254181142203",
      defaultMessage: "Hello Innocent Barasa, I visited your website and would like to enquire about your services.",
    },
} as const;

export const activeSocialLinks = site.socialLinks.filter((profile) => profile.active);
