import type { NextConfig } from "next";

const clerkKey = (
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ||
  process.env.VITE_CLERK_PUBLISHABLE_KEY ||
  process.env.CLERK_PUBLISHABLE_KEY ||
  ""
).trim().replace(/^['"]|['"]$/g, "");

const razorpayKey = (
  process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ||
  process.env.VITE_RAZORPAY_KEY_ID ||
  process.env.RAZORPAY_KEY_ID ||
  ""
).trim().replace(/^['"]|['"]$/g, "");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  env: {
    NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: clerkKey,
    VITE_CLERK_PUBLISHABLE_KEY: clerkKey,
    NEXT_PUBLIC_RAZORPAY_KEY_ID: razorpayKey,
    VITE_RAZORPAY_KEY_ID: razorpayKey,
  },
  // ✅ TypeScript and ESLint errors are now enforced during builds
  // (ignoreBuildErrors removed — fix real errors, don't hide them)
  webpack: (config) => {
    config.externals.push({
      "utf-8-validate": "commonjs utf-8-validate",
      bufferutil: "commonjs bufferutil",
    });
    return config;
  },
};

export default nextConfig;
