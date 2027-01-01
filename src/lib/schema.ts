import { site, activeSocialLinks } from "../data/site";

const personId = `${site.url}/#person`;

export function personSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": personId,
    name: site.name,
    url: site.url,
    jobTitle: site.title,
    description: site.description,
    email: `mailto:${site.email}`,
    sameAs: activeSocialLinks.map((profile) => profile.url),
  };
}

export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${site.url}/#website`,
    url: site.url,
    name: site.name,
    description: site.description,
    publisher: { "@id": personId },
    inLanguage: "en",
  };
}

export function profilePageSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${site.url}/about#profile`,
    url: `${site.url}/about`,
    name: `About ${site.name}`,
    mainEntity: { "@id": personId },
  };
}

export function serviceSchema(title: string, description: string, url: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: title,
    description,
    url,
    provider: { "@id": personId },
  };
}

export function articleSchema(article: {
  title: string;
  description: string;
  author: string;
  pubDate: Date;
  updatedDate?: Date;
  url: string;
  image?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.description,
    datePublished: article.pubDate.toISOString(),
    ...(article.updatedDate ? { dateModified: article.updatedDate.toISOString() } : {}),
    author: { "@type": "Person", "@id": personId, name: article.author, url: site.url },
    publisher: { "@id": personId },
    mainEntityOfPage: article.url,
    ...(article.image ? { image: new URL(article.image, site.url).href } : {}),
    inLanguage: "en",
  };
}

export function breadcrumbSchema(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}
