import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Cache Components is off: nearly every page is per signed-in singer, and
  // plain request-time rendering is simpler for a 15-person event.
  // Agent rules are kept in AGENTS.md by hand, so `next dev` doesn't write them.
  agentRules: false,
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
