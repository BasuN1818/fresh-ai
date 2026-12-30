
/** @type {import('next').NextConfig} */
const nextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  serverExternalPackages: ["firebase-admin", "jwks-rsa", "jose"],

  allowedDevOrigins: [
    "3000-cs-079fba47-1465-4983-a1a2-46329cc434ac.cs-asia-southeast1-seal.cloudshell.dev",
  ],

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
