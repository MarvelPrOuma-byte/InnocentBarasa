export type Service = {
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  overview: string;
  included: string[];
  audience: string;
  number: string;
};

export const services: Service[] = [
  {
    slug: "leadership-governance-consultancy",
    title: "Leadership & Governance Consultancy",
    shortTitle: "Leadership & Governance",
    description: "Practical support for emerging leaders, teams and organisations ready to grow with purpose.",
    overview:
      "Build the confidence, shared direction and practical capability to turn leadership intentions into meaningful action. Engagements are shaped around the people and context involved.",
    included: [
      "Leadership coaching and mentorship",
      "Youth leadership development",
      "Organisational strategy support",
      "Governance and team-development support",
      "Capacity-building sessions",
    ],
    audience: "Emerging leaders, youth groups, community initiatives and organisations seeking tailored leadership or governance support.",
    number: "01",
  },
  {
    slug: "graphic-design-branding",
    title: "Graphic Design & Branding",
    shortTitle: "Graphic Design & Branding",
    description: "Clear, consistent visual communication that helps ideas and organisations stand out.",
    overview:
      "Develop a considered visual identity and communication materials that express your purpose consistently across print and digital channels.",
    included: [
      "Logo and visual identity design",
      "Business cards and corporate profiles",
      "Posters, flyers and event graphics",
      "Social media designs",
      "Brand presentation materials",
    ],
    audience: "Entrepreneurs, community initiatives, early-stage organisations and individuals building a recognisable brand.",
    number: "02",
  },
  {
    slug: "website-digital-solutions",
    title: "Website & Digital Solutions",
    shortTitle: "Websites & Digital",
    description: "Thoughtful digital experiences and technology guidance designed around real needs.",
    overview:
      "Plan and shape accessible digital platforms that make information easier to find and services easier to understand, with technology selected to suit the goal.",
    included: [
      "Website planning and development",
      "Digital platform concepts and implementation",
      "Digital transformation guidance",
      "Technology and innovation solutions",
    ],
    audience: "Small organisations, entrepreneurs, community initiatives and teams exploring useful digital improvements.",
    number: "03",
  },
  {
    slug: "public-speaking-event-moderation",
    title: "Public Speaking & Event Moderation",
    shortTitle: "Speaking & Moderation",
    description: "Purposeful speaking and facilitation for conversations that move people and ideas forward.",
    overview:
      "Bring clarity, energy and thoughtful facilitation to events, panels and discussions, with content tailored to the audience and occasion.",
    included: [
      "Keynote and motivational speaking",
      "Panel and discussion moderation",
      "Event hosting and facilitation",
      "Conference and webinar sessions",
    ],
    audience: "Event organisers, educational communities, organisations and initiatives hosting leadership or innovation conversations.",
    number: "04",
  },
  {
    slug: "nursing-coaching-academic-resources",
    title: "Nursing Coaching & Academic Resources",
    shortTitle: "Nursing Learning Support",
    description: "Learning support and study resources for nursing students, focused on education and preparation.",
    overview:
      "Support nursing learners with structured study resources, academic coaching and interview preparation. This is educational support, not clinical advice, diagnosis or treatment.",
    included: [
      "Nursing certificate and diploma coaching",
      "Revision notes and learning resources",
      "Clinical learning support",
      "Nursing interview preparation",
    ],
    audience: "Nursing certificate and diploma students seeking academic guidance or structured interview preparation.",
    number: "05",
  },
  {
    slug: "social-media-digital-marketing",
    title: "Social Media & Digital Marketing",
    shortTitle: "Social Media & Marketing",
    description: "Practical content and channel support to strengthen digital visibility and audience connection.",
    overview:
      "Create a more intentional digital presence with content planning, promotion and audience engagement support aligned to your brand and goals.",
    included: [
      "Content planning and creation",
      "Social media management support",
      "Digital promotion",
      "Brand visibility and audience engagement",
    ],
    audience: "Individuals, small organisations, entrepreneurs and community projects seeking stronger online communication.",
    number: "06",
  },
  {
    slug: "strategic-partnerships-event-collaboration",
    title: "Strategic Partnerships & Event Collaboration",
    shortTitle: "Partnerships & Events",
    description: "Collaboration support that brings people, networks and purposeful projects together.",
    overview:
      "Explore practical ways to build partnerships, strengthen networks and coordinate event collaboration in support of shared goals.",
    included: [
      "Partnership development support",
      "Event collaboration",
      "Networking initiatives",
      "Project promotion",
    ],
    audience: "Community initiatives, event organisers, organisations and individuals developing collaborative projects.",
    number: "07",
  },
  {
    slug: "personal-career-development",
    title: "Personal & Career Development",
    shortTitle: "Personal & Career Growth",
    description: "Individual guidance to help people communicate their strengths and take considered next steps.",
    overview:
      "Clarify your professional story, strengthen how you present yourself and prepare thoughtfully for career opportunities and transitions.",
    included: [
      "CV and professional profile guidance",
      "Personal branding support",
      "Career preparation",
      "Professional mentorship",
    ],
    audience: "Students, early-career professionals, emerging leaders and people preparing for a new opportunity.",
    number: "08",
  },
];
