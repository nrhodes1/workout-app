// Service worker: offline caching (as before) plus workout reminders delivered by Web Push.
import { clientsClaim } from 'workbox-core';
import { cleanupOutdatedCaches, precacheAndRoute } from 'workbox-precaching';

// The page's DOM typings do not describe a worker, so name just what is used here.
interface PushEvent {
  data: { json(): unknown } | null;
  waitUntil(p: Promise<unknown>): void;
}
interface ClickEvent {
  notification: { close(): void; data?: { url?: string } };
  waitUntil(p: Promise<unknown>): void;
}
interface WindowClient {
  focus(): Promise<unknown>;
}
interface Scope {
  registration: { scope: string; showNotification(title: string, options: object): Promise<void> };
  clients: { matchAll(options: object): Promise<WindowClient[]>; openWindow(url: string): Promise<unknown> };
  skipWaiting(): Promise<void>;
  addEventListener(type: 'push', cb: (e: PushEvent) => void): void;
  addEventListener(type: 'notificationclick', cb: (e: ClickEvent) => void): void;
}
const sw = self as unknown as Scope;

// Take over as soon as a new version is installed.
void sw.skipWaiting();
clientsClaim();
cleanupOutdatedCaches();
// The build tool replaces this exact text with the list of files to cache.
precacheAndRoute((self as unknown as { __WB_MANIFEST: never }).__WB_MANIFEST);

interface Payload {
  title?: string;
  body?: string;
  tag?: string;
}

// iOS requires every push to show a notification, so this always does.
sw.addEventListener('push', (event) => {
  let payload: Payload = {};
  try {
    payload = (event.data?.json() as Payload) ?? {};
  } catch {
    // A push with no readable body still gets a plain notification.
  }
  event.waitUntil(
    sw.registration.showNotification(payload.title ?? 'Trainer', {
      body: payload.body ?? '',
      tag: payload.tag, // a repeat of the same reminder replaces the old one
      icon: 'icon-192.png',
      data: { url: sw.registration.scope },
    }),
  );
});

sw.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = event.notification.data?.url ?? sw.registration.scope;
  event.waitUntil(
    sw.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((open) => (open[0] ? open[0].focus() : sw.clients.openWindow(url))),
  );
});
