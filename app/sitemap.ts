import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
 const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://tradeaiworkspace.com";

 return [
 {
 url: "https://tradeaiworkspace.com/tools/xauusd-calculator",
 lastModified: new Date(),
 changeFrequency: "weekly",
 priority: 0.9,
 },
 {
 url: baseUrl,
 lastModified: new Date(),
 changeFrequency: "weekly",
 priority: 1.0,
 },
 ];
}
