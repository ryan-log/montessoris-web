import { MetadataRoute } from "next";
import { getSortedPostsData } from "@/lib/posts";
import { getDictionary } from "@/lib/dictionaries";
import { MATERIALS } from "@/features/experience/materials";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://montessoris.net";
  const posts = getSortedPostsData();
  const dict = getDictionary("ko");
  // 콘텐츠가 거의 고정된 정적/장점 페이지는 매 빌드마다 lastmod가 바뀌지 않도록 고정한다.
  const staticLastModified = new Date("2026-06-03");
  const renewalLastModified = new Date("2026-12-12");

  const staticRoutes: MetadataRoute.Sitemap = [
    { path: "", priority: 1, revised: true },
    { path: "/montessori", priority: 0.8, revised: true },
    { path: "/programs", priority: 0.8 },
    { path: "/benefits", priority: 0.8 },
    { path: "/blog", priority: 0.9, changeFrequency: "weekly" as const, revised: true },
    { path: "/counsel", priority: 0.9, changeFrequency: "weekly" as const },
    { path: "/experience", priority: 0.85, changeFrequency: "weekly" as const },
    { path: "/privacy", priority: 0.3, revised: true },
    { path: "/terms", priority: 0.3 },
  ].map((route) => ({
    url: `${baseUrl}${route.path}${route.path === "" ? "" : "/"}`,
    lastModified: route.revised ? renewalLastModified : staticLastModified,
    changeFrequency: route.changeFrequency || ("monthly" as const),
    priority: route.priority,
  }));

  const blogPosts = posts.map((post) => ({
    url: `${baseUrl}/blog/${post.id}/`,
    lastModified: new Date(post.dateModified ?? post.date),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const benefitRoutes = dict.benefits.items.map((item) => ({
    url: `${baseUrl}/benefits/${item.id}/`,
    lastModified: staticLastModified,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  const experienceRoutes = MATERIALS.map((m) => ({
    url: `${baseUrl}/experience/${m.slug}/`,
    lastModified: staticLastModified,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...benefitRoutes, ...experienceRoutes, ...blogPosts];
}
