import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // Une seule adresse publique : l'ancienne adresse Vercel renvoie vers le domaine.
  async redirects() {
    return [
      {
        source: "/:chemin*",
        has: [{ type: "host", value: "bulletin-de-paie-six.vercel.app" }],
        destination: "https://bp.tilstack.me/:chemin*",
        permanent: true,
      },
    ];
  },
  partialPrefetching: true,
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
