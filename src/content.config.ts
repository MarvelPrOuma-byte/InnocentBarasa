import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const insights = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/insights" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    author: z.string().default("Innocent Barasa"),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    category: z.enum([
      "Leadership",
      "Governance",
      "Innovation",
      "Technology",
      "Creativity",
      "Education",
      "Personal Development",
      "Social Impact",
    ]),
    featuredImage: z.string().optional(),
    references: z.array(z.object({ title: z.string(), url: z.url() })).default([]),
    related: z.array(z.string()).default([]),
  }),
});

const portfolio = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/portfolio" }),
  schema: z.object({
    title: z.string(),
    category: z.enum([
      "Graphic Design",
      "Branding",
      "Websites",
      "Leadership Initiatives",
      "Speaking Engagements",
      "Community Projects",
    ]),
    description: z.string(),
    challenge: z.string(),
    approach: z.string(),
    deliverables: z.array(z.string()),
    outcomes: z.array(z.string()).default([]),
    images: z.array(z.object({ src: z.string(), alt: z.string() })).default([]),
    date: z.coerce.date().optional(),
    externalLinks: z.array(z.object({ title: z.string(), url: z.url() })).default([]),
  }),
});

export const collections = { insights, portfolio };
