// ASCEND's service worker: shows the app's notifications and opens the app when one is tapped.
self.addEventListener("push", (event) => {
  let msg = { title: "ASCEND", body: "", url: "/" };
  try { msg = { ...msg, ...event.data.json() }; } catch { /* plain text */ }
  event.waitUntil(self.registration.showNotification(msg.title, { body: msg.body, tag: msg.tag, icon: "/icon-192.png", badge: "/icon-192.png", data: { url: msg.url } }));
});
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || "/";
  event.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((wins) => {
    for (const w of wins) { if ("focus" in w) { w.navigate(url).catch(() => {}); return w.focus(); } }
    return self.clients.openWindow(url);
  }));
});
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
