import type { Metadata } from "next";
import ClientWrapper from "./client-wrapper";
import { SeoContentShell } from "@/src/components/seo/SeoContentShell";

export const metadata: Metadata = {
  title: "AstroGuru — #1 AI Vedic Astrologer, Free Janam Kundli & Gun Milan",
  description:
    "India's most accurate Vedic AI astrology platform. Get instant sub-arcminute accurate Janam Kundli, 36-Guna Kundli Matching for marriage, and 24/7 consultation with specialized Vedic astrologers. 150 Free Credits on Signup.",
  alternates: {
    canonical: "https://astroguru.sitekraft.dev",
  },
};

export default function Home() {
  const clerkPubKey = (
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ||
    process.env.VITE_CLERK_PUBLISHABLE_KEY ||
    process.env.CLERK_PUBLISHABLE_KEY ||
    ""
  ).trim().replace(/^['"]|['"]$/g, "");

  return (
    <ClientWrapper
      initialClerkPubKey={clerkPubKey}
      fallback={<SeoContentShell path="/" />}
    />
  );
}
