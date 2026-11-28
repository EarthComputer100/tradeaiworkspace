import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://tradeaiworkspace.com";

  return {
    rules: [
      {
        userAgent: ["*", "OAI-SearchBot", "ChatGPT-User", "Googlebot", "Bingbot"],
        allow: ["/", "/llms.txt"],
        disallow: ["/api/", "/login"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
