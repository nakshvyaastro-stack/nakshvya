import * as webpush from "web-push";
import { connectToDatabase } from "@/src/lib/db/connect";
import { AstrologerModel, memoryFallbackStore } from "@/src/lib/db/models";

export interface AstroPushPayload {
  title: string;
  body: string;
  url?: string;
  tag?: string;
  userId?: string;
}

let vapidConfigured = false;

function ensureVapidConfigured(): boolean {
  if (vapidConfigured) return true;
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim();
  const privateKey = process.env.VAPID_PRIVATE_KEY?.trim();
  const subject = process.env.VAPID_SUBJECT?.trim() || "mailto:support@nakshvya.com";

  if (!publicKey || !privateKey) {
    return false;
  }

  try {
    webpush.setVapidDetails(subject, publicKey, privateKey);
    vapidConfigured = true;
    return true;
  } catch {
    return false;
  }
}

/**
 * Sends a Web Push notification to all registered devices of an astrologer.
 * Gracefully no-ops if VAPID keys are not configured or astrologer has no subscriptions.
 */
export async function sendPushToAstrologer(
  identifier: { slug?: string; id?: string },
  payload: AstroPushPayload
): Promise<{ sent: number; failed: number }> {
  if (!ensureVapidConfigured()) {
    return { sent: 0, failed: 0 };
  }

  const slug = identifier.slug?.trim();
  const id = identifier.id?.trim();
  if (!slug && !id) return { sent: 0, failed: 0 };

  const { isConnected } = await connectToDatabase();
  let subscriptions: Array<{ endpoint: string; keys: { p256dh: string; auth: string } }> = [];
  let resolvedSlug = slug || "";

  if (isConnected) {
    const query = slug ? { slug } : { _id: id };
    const astro = await AstrologerModel.findOne(query)
      .select("slug pushSubscriptions")
      .lean();
    if (astro) {
      resolvedSlug = (astro as any).slug || resolvedSlug;
      subscriptions = Array.isArray((astro as any).pushSubscriptions)
        ? (astro as any).pushSubscriptions
        : [];
    }
  } else if (slug) {
    const memAstro = memoryFallbackStore.astrologers.get(slug);
    if (memAstro && Array.isArray(memAstro.pushSubscriptions)) {
      subscriptions = memAstro.pushSubscriptions;
    }
  }

  if (subscriptions.length === 0) {
    return { sent: 0, failed: 0 };
  }

  const notificationBody = JSON.stringify({
    title: payload.title,
    body: payload.body,
    url: payload.url || "/astrologer",
    tag: payload.tag || "nakshvya-astro-msg",
    icon: "/icon-192.png",
    badge: "/icon-96.png",
    userId: payload.userId,
  });

  let sent = 0;
  let failed = 0;
  const expiredEndpoints: string[] = [];

  await Promise.all(
    subscriptions.map(async (sub) => {
      if (!sub?.endpoint || !sub?.keys?.p256dh || !sub?.keys?.auth) return;
      try {
        await webpush.sendNotification(
          {
            endpoint: sub.endpoint,
            keys: {
              p256dh: sub.keys.p256dh,
              auth: sub.keys.auth,
            },
          },
          notificationBody
        );
        sent += 1;
      } catch (err: any) {
        failed += 1;
        const statusCode = err?.statusCode;
        if (statusCode === 404 || statusCode === 410) {
          expiredEndpoints.push(sub.endpoint);
        }
      }
    })
  );

  // Clean up expired subscriptions
  if (expiredEndpoints.length > 0) {
    if (isConnected && resolvedSlug) {
      await AstrologerModel.updateOne(
        { slug: resolvedSlug },
        { $pull: { pushSubscriptions: { endpoint: { $in: expiredEndpoints } } } }
      ).catch(() => {});
    } else if (resolvedSlug) {
      const memAstro = memoryFallbackStore.astrologers.get(resolvedSlug);
      if (memAstro && Array.isArray(memAstro.pushSubscriptions)) {
        memAstro.pushSubscriptions = memAstro.pushSubscriptions.filter(
          (s: any) => !expiredEndpoints.includes(s.endpoint)
        );
      }
    }
  }

  return { sent, failed };
}
