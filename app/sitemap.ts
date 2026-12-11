import type { MetadataRoute } from "next";
import { MOCK_PROPERTIES, MOCK_PROJECTS, MOCK_BLOG_POSTS } from "@/data/mockData";

const BASE_URL = "https://www.shreejirealtors.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    "",
    "/about",
    "/properties",
    "/properties/residential",
    "/properties/commercial",
    "/projects",
    "/3d-experience",
    "/services",
    "/partners",
    "/team",
    "/contact",
    "/blog",
    "/privacy-policy",
    "/terms-and-conditions",
  ].map((route) => ({
    url: `${BASE_URL}${route}`,
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1.0 : 0.8,
  }));

  const propertyRoutes = MOCK_PROPERTIES.map((p) => ({
    url: `${BASE_URL}/properties/${p.slug}`,
    changeFrequency: "daily" as const,
    priority: 0.9,
  }));

  const projectRoutes = MOCK_PROJECTS.map((p) => ({
    url: `${BASE_URL}/projects/${p.slug}`,
    changeFrequency: "weekly" as const,
    priority: 0.85,
  }));

  const blogRoutes = MOCK_BLOG_POSTS.map((b) => ({
    url: `${BASE_URL}/blog/${b.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...propertyRoutes, ...projectRoutes, ...blogRoutes];
}
