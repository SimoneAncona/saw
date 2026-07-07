/// <reference lib="WebWorker" />
/// <reference types="vite/client" />

import { clientsClaim } from "workbox-core";
import { precacheAndRoute } from "workbox-precaching";
import { registerRoute } from "workbox-routing";
import {
  CacheFirst,
  NetworkFirst,
  StaleWhileRevalidate,
} from "workbox-strategies";

declare let self: ServiceWorkerGlobalScope;

console.log("Custom SW");

self.skipWaiting();
clientsClaim();

precacheAndRoute(self.__WB_MANIFEST);

registerRoute(
  ({ url }) => url.pathname.startsWith("/api"),
  new NetworkFirst({
    cacheName: "api-cache",
    networkTimeoutSeconds: 5,
  }),
);

registerRoute(
  ({ request }) => request.destination === "image",
  new CacheFirst({
    cacheName: "image-cache",
  }),
);

registerRoute(
  ({ request }) =>
    request.destination === "style" ||
    request.destination === "script" ||
    request.destination === "font",
  new StaleWhileRevalidate({
    cacheName: "assets-cache",
  }),
);

self.addEventListener("push", (event) => {
  console.log(event);
  if (!event.data) return;

  let data: {
    title?: string;
    body?: string;
    icon?: string;
    badge?: string;
    url?: string;
  };

  try {
    data = event.data.json();
  } catch {
    data = {
      title: "Notifica",
      body: event.data.text(),
    };
  }

  event.waitUntil(
    self.registration.showNotification(data.title ?? "Kortex", {
      body: data.body,
      icon: data.icon ?? "/pwa-192x192.png",
      badge: data.badge ?? "/pwa-192x192.png",
      data: {
        url: data.url ?? "/",
      },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const url = event.notification.data?.url ?? "/";

  event.waitUntil(
    self.clients
      .matchAll({
        type: "window",
        includeUncontrolled: true,
      })
      .then((clientList) => {
        for (const client of clientList) {
          if ("focus" in client) {
            client.navigate(url);
            return client.focus();
          }
        }

        return self.clients.openWindow(url);
      }),
  );
});

self.addEventListener("activate", (event) => {
  const keepCaches = ["api-cache", "image-cache", "assets-cache"];

  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.map((key) => {
          if (!keepCaches.includes(key)) {
            return caches.delete(key);
          }
        }),
      ),
    ),
  );
});
