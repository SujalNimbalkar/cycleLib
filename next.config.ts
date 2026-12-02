import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // firebase-admin is externalized by Next.js by default (server-external-packages.jsonc),
  // but its jwt.js does `require("jwks-rsa")` -> `require("jose")`, and jose@6 ships ESM-only
  // with no CJS build. Raw Node require() of that chain throws ERR_REQUIRE_ESM. Forcing it
  // into the bundle instead lets the bundler's own ESM interop handle jose correctly.
  transpilePackages: ["firebase-admin"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
