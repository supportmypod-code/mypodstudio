/* MyPod service worker. Bump VERSION on every release so customers get the new files. */
const VERSION = "mypod-v20";
const CORE = ["./", "index.html", "manifest.webmanifest", "logo.png", "ads/openai-booking.js", "newyear/newyear.js", "icons/icon-192.png", "icons/icon-512.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== VERSION).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;   // bookings (Apps Script) and remote images always go to the network
  if (r.mode === "navigate") {                                                    // pages: network first, cached copy when offline
    // v15: ask GitHub for the newest page, not the phone's 10-minute copy (a navigate request cannot take options, so use its URL)
    e.respondWith(fetch(r.url, { cache: "no-cache", credentials: "same-origin" }).then(res => { if (res.ok) { const c = res.clone(); caches.open(VERSION).then(x => x.put("index.html", c)); } return res; }).catch(() => caches.match("index.html")));
    return;
  }
  e.respondWith(caches.match(r).then(hit => {                                      // files: cached copy now, refreshed in the background
    const net = fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(VERSION).then(x => x.put(r, c)); } return res; }).catch(() => hit);
    return hit || net;
  }));
});


/* v16 Flash notifications from MyPod (Firebase Cloud Messaging sends the message here).
   v17 Live booking updates: every update for a booking uses the same tag (bk-<ID>), so it replaces the last one on the
   phone instead of stacking up. Extra fields: step (0-4), quiet ("1" = update without a sound), sticky ("1" = stays on
   screen on computers), actions ("track,call" / "rate"). */
const MP_ACTIONS = { track: { action: "track", title: "Track live" }, call: { action: "call", title: "Call MyPod" }, rate: { action: "rate", title: "Rate us" } };
self.addEventListener("push", e => {
  let j = {};
  try { j = e.data ? e.data.json() : {}; } catch (x) { j = { data: { title: "MyPod", body: e.data ? e.data.text() : "" } }; }
  const d = j.data || {}, n = j.notification || {};
  const title = d.title || n.title || "MyPod", body = d.body || n.body || "";
  const quiet = d.quiet === "1";
  const opts = { body, tag: d.tag || "mypod", renotify: !quiet, silent: quiet,
    icon: "icons/icon-192.png", badge: "icons/icon-192.png", timestamp: Date.now(),
    requireInteraction: d.sticky === "1",
    actions: String(d.actions || "").split(",").map(k => MP_ACTIONS[k.trim()]).filter(Boolean).slice(0, 2),
    data: { url: d.url || "./", tag: d.tag || "" } };
  if (!quiet) opts.vibrate = [200, 100, 200];   // a silent update may not vibrate
  e.waitUntil(self.registration.showNotification(title, opts).catch(() => self.registration.showNotification(title, { body, tag: opts.tag, icon: opts.icon, data: opts.data })));
});

/* Tapping a notification opens the page it is about. Buttons: Track live, Call MyPod, Rate us. */
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const d = e.notification.data || {}, id = String(d.tag || "").replace(/^bk-/, "");
  if (e.action === "call") { e.waitUntil(clients.openWindow ? clients.openWindow("tel:+919886950617") : Promise.resolve()); return; }
  let target = d.url || "./#manage";
  if (e.action === "track" && id) target = "./#track=" + encodeURIComponent(id);
  if (e.action === "rate" && id) target = "./#rate=" + encodeURIComponent(id);
  const url = new URL(target, self.registration.scope).href;
  e.waitUntil((async () => {
    const all = await clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const c of all) { if ("focus" in c) { try { if (c.url !== url && "navigate" in c) await c.navigate(url); } catch (x) {} await c.focus(); return; } }
    if (clients.openWindow) await clients.openWindow(url);
  })());
});

/* Background check of the customer's bookings (Chrome / Edge on Android, installed app only). */
function mpcIdb(mode, fn) {
  return new Promise((res, rej) => {
    const r = indexedDB.open("mypodcust", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("kv");
    r.onerror = () => rej(r.error);
    r.onsuccess = () => {
      const tx = r.result.transaction("kv", mode), q = fn(tx.objectStore("kv"));
      tx.oncomplete = () => res(q && q.result);
      tx.onerror = () => rej(tx.error);
    };
  });
}
const MPC_TXT = {
  "In Progress": ["\uD83E\uDDFD Washing now", "Our team has started on your vehicle.\n\u25B0\u25B0\u25B0\u25B0\u25B1  Washing"],
  "Completed": ["\u2728 Your vehicle is ready!", "Your service is complete. Thank you for choosing MyPod!\n\u25B0\u25B0\u25B0\u25B0\u25B0  Ready"],
  "Cancelled": ["Booking cancelled", "Your booking has been cancelled."],
  "Confirmed": ["Booking confirmed", "Your booking is confirmed."],
  "No-show": ["Booking closed", "This booking was marked as a no-show."]
};
async function mpcCheck() {
  const cfg = await mpcIdb("readonly", st => st.get("cfg"));
  if (!cfg || !cfg.api || !(cfg.watch || []).length) return;
  const FINAL = /^(completed|cancelled|no-show)$/i;
  let changed = false;
  for (const w of cfg.watch) {
    if (FINAL.test(w.status || "")) continue;
    try {
      const r = await fetch(cfg.api, { method: "POST", redirect: "follow",
        body: JSON.stringify({ action: "lookupBooking", bookingId: w.id, customerPhone: w.phone, website: "" }) });
      const j = await r.json(); if (!j.ok || !j.booking) continue;
      if (j.booking.status !== w.status) {
        w.status = j.booking.status; changed = true;
        const t = MPC_TXT[w.status] || ["Booking update", "Status: " + w.status];
        await self.registration.showNotification(t[0], { body: t[1], tag: "bk-" + w.id, renotify: true,
          icon: "icons/icon-192.png", badge: "icons/icon-192.png", vibrate: [200, 100, 200], data: { url: "./#track=" + w.id, tag: "bk-" + w.id } });
      }
    } catch (e) {}
  }
  if (changed) await mpcIdb("readwrite", st => st.put(cfg, "cfg"));
}
self.addEventListener("periodicsync", e => { if (e.tag === "mp-booking") e.waitUntil(mpcCheck().catch(() => {})); });
