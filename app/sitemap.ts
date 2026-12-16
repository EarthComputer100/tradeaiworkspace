import type { MetadataRoute } from "next";
import { baseUrl, catalog, tools } from "@/lib/tools/catalog";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "/", "/giveaways", "/tools", ...tools.map(tool => "/tools/" + catalog[tool].slug),
    "/about", "/pricing", "/contact", "/security", "/terms", "/privacy",
    "/refund-policy", "/us", "/global",
  ].map(path => ({ url: baseUrl + path }));
}
