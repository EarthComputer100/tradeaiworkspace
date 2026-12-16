import type { MetadataRoute } from "next";
import { baseUrl } from "@/lib/tools/catalog";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: process.env.NEXT_PUBLIC_STAGE !== "production" ? {userAgent:"*",disallow:"/"} : { userAgent: "*", allow: "/", disallow: ["/api/", "/login", "/workspace", "/admin/", "/auth/"] },
    sitemap: baseUrl + "/sitemap.xml",
  };
}
