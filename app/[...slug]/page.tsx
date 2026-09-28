import ClientWrapper from "../client-wrapper";

export default function CatchAllPage() {
  const clerkPubKey = (
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ||
    process.env.VITE_CLERK_PUBLISHABLE_KEY ||
    process.env.CLERK_PUBLISHABLE_KEY ||
    ""
  ).trim().replace(/^['"]|['"]$/g, "");

  return <ClientWrapper initialClerkPubKey={clerkPubKey} />;
}
