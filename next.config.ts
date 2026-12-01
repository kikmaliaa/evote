import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Foto kandidat bisa berasal dari URL mana pun yang diisi admin (https saja).
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
};

export default nextConfig;
