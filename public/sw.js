// Minimal service worker: makes the app installable. It doesn't cache pages,
// so singers always see current data. Web push handlers come with
// add-notifications.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));
self.addEventListener("fetch", () => {});
