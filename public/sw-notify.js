// Imported into the generated service worker. Tapping a reminder brings the
// journal forward (or opens it) on Today.
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || "/?view=daily";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((wins) => {
      for (const win of wins) {
        if ("focus" in win) {
          win.postMessage({ type: "reminder-click", tag: event.notification.tag });
          return win.focus();
        }
      }
      return self.clients.openWindow(url);
    })
  );
});
