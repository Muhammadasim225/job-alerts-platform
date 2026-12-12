"use client";

/**
 * Web Push subscription (de-slop pass 3 — honesty fix F1).
 *
 * The backend already exposes POST /v1/me/push-subscriptions and the
 * notifier can send Web Push, but the frontend never subscribed: it only
 * asked for notification permission and then claimed "Push Active".
 * Permission alone delivers nothing.
 *
 * Real flow, in order: permission -> service worker (/sw.js, push-only,
 * no caching/PWA behaviour) -> PushManager.subscribe with the VAPID public
 * key -> POST the subscription to our BFF (/api/me/push-subscriptions).
 * Only a completed subscription may be called "active" in the UI.
 *
 * The VAPID public key must be provided at build time as
 * NEXT_PUBLIC_VAPID_PUBLIC_KEY (it must match the notifier's private key).
 * Until it is set, `pushConfigured()` is false and the UI must say push is
 * not live yet and email alerts are the active channel — never fake it.
 */

export type PushResult =
  | "subscribed"
  | "denied"
  | "unsupported"
  | "not-configured"
  | "error";

export function pushConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY);
}

function urlBase64ToUint8Array(base64: string): Uint8Array {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + padding).replace(/-/g, "+").replace(/_/g, "/"));
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

export async function subscribeToPush(): Promise<PushResult> {
  if (
    typeof window === "undefined" ||
    !("Notification" in window) ||
    !("serviceWorker" in navigator) ||
    !("PushManager" in window)
  ) {
    return "unsupported";
  }
  const key = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  if (!key) return "not-configured";

  try {
    const permission = await Notification.requestPermission();
    if (permission !== "granted") return "denied";

    const registration = await navigator.serviceWorker.register("/sw.js");
    const subscription =
      (await registration.pushManager.getSubscription()) ??
      (await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(key) as BufferSource,
      }));

    const res = await fetch("/api/me/push-subscriptions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(subscription.toJSON()),
    });
    if (!res.ok) return "error";
    return "subscribed";
  } catch {
    return "error";
  }
}
