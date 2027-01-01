import pages from "../data/pages.json";
import posts from "../data/posts.json";

export interface MigratedImage {
  src: string;
  alt: string;
  caption: string;
}

export interface MigratedPage {
  slug: string;
  title: string;
  description: string;
  sourceUrl: string;
  contentHtml: string;
  images: MigratedImage[];
}

export interface WorkshopPost {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  sourceUrl: string;
  contentHtml: string;
  images: MigratedImage[];
  image: string | null;
  imageAlt: string;
}

export const migratedPages = pages as MigratedPage[];
export const workshopPosts = posts as WorkshopPost[];

export function getPage(slug: string): MigratedPage {
  const page = migratedPages.find((item) => item.slug === slug);
  if (!page) throw new Error(`Missing migrated page: ${slug}`);
  return page;
}

export function formatDate(date: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

export function postsByYear(): Map<string, WorkshopPost[]> {
  const groups = new Map<string, WorkshopPost[]>();
  for (const post of workshopPosts) {
    const year = post.date.slice(0, 4);
    groups.set(year, [...(groups.get(year) || []), post]);
  }
  return groups;
}
