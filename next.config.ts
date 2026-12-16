import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  async rewrites() {
    return process.env.NEXT_PUBLIC_STAGE === "demo" ? [
      {source:"/sample/auth/v1/:path*",destination:"http://127.0.0.1:4109/auth/v1/:path*"},
      {source:"/sample/rest/v1/:path*",destination:"http://127.0.0.1:4109/rest/v1/:path*"},
    ] : [];
  },
  poweredByHeader: false,
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        ...(process.env.NEXT_PUBLIC_STAGE === "production" ? [] : [{key:"X-Robots-Tag",value:"noindex, nofollow, noarchive"}]),
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'" },
      ],
    }];
  },
  turbopack: {
    root: path.resolve(__dirname),
  },
};

export default nextConfig;