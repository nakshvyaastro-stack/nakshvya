import type { NextConfig } from "next";

const clerkKey = (
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ||
  process.env.CLERK_PUBLISHABLE_KEY ||
  ""
).trim().replace(/^['"]|['"]$/g, "");

const razorpayKey = (
  process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ||
  process.env.RAZORPAY_KEY_ID ||
  ""
).trim().replace(/^['"]|['"]$/g, "");

const telegramToken = (
  process.env.TELEGRAM_BOT_TOKEN ||
  "8970080991:AAFkWlUr-flbcYSbFe1dfmFHJkJ66v1sRr0"
).trim();

const telegramChatId = (
  process.env.TELEGRAM_CHAT_ID ||
  "6489196936,1908607103"
).trim();

const nextConfig: NextConfig = {
  reactStrictMode: true,
  env: {
    NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: clerkKey,
    NEXT_PUBLIC_RAZORPAY_KEY_ID: razorpayKey,
    TELEGRAM_BOT_TOKEN: telegramToken,
    TELEGRAM_CHAT_ID: telegramChatId,
  },
  webpack: (config) => {
    config.externals.push({
      "utf-8-validate": "commonjs utf-8-validate",
      bufferutil: "commonjs bufferutil",
    });
    return config;
  },
};

export default nextConfig;
