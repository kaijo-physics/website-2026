import { networkInterfaces } from "node:os";
import type { NextConfig } from "next";

// スマホからの開発確認用に、このPCのプライベートIPv4アドレスだけを追加する。
function getLanAddresses() {
  return Object.values(networkInterfaces()).flatMap((entries) =>
    (entries ?? [])
      .filter(
        ({ family, internal, address }) =>
          family === "IPv4" &&
          !internal &&
          /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(address),
      )
      .map(({ address }) => address),
  );
}

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    const isDevelopment = process.env.NODE_ENV === "development";
    const scriptSources = isDevelopment
      ? "'self' 'unsafe-inline' 'unsafe-eval'"
      : "'self' 'unsafe-inline'";
    const contentSecurityPolicyParts = [
      "default-src 'self'",
      `script-src ${scriptSources}`,
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https:",
      "font-src 'self' data:",
      "connect-src 'self' ws: wss: https:",
      "frame-src 'self' https://www.youtube.com https://youtube.com",
      "frame-ancestors 'none'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self' https://github.com",
    ];
    if (!isDevelopment) contentSecurityPolicyParts.push("upgrade-insecure-requests");
    const contentSecurityPolicy = contentSecurityPolicyParts.join("; ");

    const securityHeaders = [
      { key: "Content-Security-Policy", value: contentSecurityPolicy },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
      { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
      ...(isDevelopment
        ? []
        : [{ key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" }]),
    ];

    return [
      { source: "/(.*)", headers: securityHeaders },
      {
        source: "/editor",
        headers: [{ key: "Cache-Control", value: "no-store, private" }],
      },
      {
        source: "/api/(.*)",
        headers: [{ key: "Cache-Control", value: "no-store, private" }],
      },
    ];
  },
  images: {
    // 本文画像には同名での差し替えを識別するクエリを付ける。
    localPatterns: [
      { pathname: "/article-assets/**" },
      { pathname: "/**", search: "" },
    ],
  },
  allowedDevOrigins:
    process.env.NODE_ENV === "development" ? getLanAddresses() : [],
  async rewrites() {
    if (process.env.NODE_ENV !== "development") {
      return [];
    }
    // 本番ビルドの画像が残っていても、開発中は原本を優先する。
    return {
      beforeFiles: [
        {
          source: "/article-assets/:path*",
          destination: "/dev-images/:path*",
        },
      ],
    };
  },
  outputFileTracingIncludes: {
    "/articles/*": ["./content/articles/*/*.md", "./.article-image-manifest.json"],
  },
  outputFileTracingExcludes: {
    "/*": [
      "./content/articles/**/*.{png,jpg,jpeg,webp,gif,avif}",
      "./public/article-assets/**/*",
    ],
  },
};

export default nextConfig;
