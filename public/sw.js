// Service Worker for Udhar Tracker PWA

const CACHE_NAME = "udhar-tracker-v1.0.0";
const OFFLINE_URL = "/offline.html";

// Assets to cache on install
const PRECACHE_ASSETS = [
  "/",
  "/index.html",
  "/manifest.json",
  "/favicon.ico",
  // Add other static assets you want to cache
];

// Install event - precache assets
self.addEventListener("install", (event) => {
  console.log("Service Worker installing...");

  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => {
        console.log("Caching app shell");
        return cache.addAll(PRECACHE_ASSETS);
      })
      .then(() => {
        console.log("Service Worker installed");
        return self.skipWaiting();
      })
  );
});

// Activate event - clean up old caches
self.addEventListener("activate", (event) => {
  console.log("Service Worker activating...");

  event.waitUntil(
    caches
      .keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            if (cacheName !== CACHE_NAME) {
              console.log("Deleting old cache:", cacheName);
              return caches.delete(cacheName);
            }
          })
        );
      })
      .then(() => {
        console.log("Service Worker activated");
        return self.clients.claim();
      })
  );
});

// Fetch event - network first, cache fallback
self.addEventListener("fetch", (event) => {
  // Skip non-GET requests
  if (event.request.method !== "GET") return;

  // Skip chrome-extension requests
  if (event.request.url.startsWith("chrome-extension://")) return;

  // Skip analytics and external resources
  if (
    event.request.url.includes("google-analytics") ||
    event.request.url.includes("gtag")
  ) {
    return;
  }

  event.respondWith(
    // Try network first
    fetch(event.request)
      .then((response) => {
        // Check if valid response
        if (!response || response.status !== 200 || response.type !== "basic") {
          return response;
        }

        // Clone the response
        const responseToCache = response.clone();

        // Cache the response
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(event.request, responseToCache);
        });

        return response;
      })
      .catch(() => {
        // Network failed, try cache
        return caches.match(event.request).then((cachedResponse) => {
          if (cachedResponse) {
            return cachedResponse;
          }

          // If not in cache and we're offline, show offline page
          if (event.request.mode === "navigate") {
            return caches.match(OFFLINE_URL);
          }

          // For API requests, return error response
          if (event.request.url.includes("/api/")) {
            return new Response(
              JSON.stringify({
                success: false,
                message: "You are offline. Please check your connection.",
              }),
              {
                status: 503,
                headers: { "Content-Type": "application/json" },
              }
            );
          }

          return new Response("Network error", {
            status: 503,
            statusText: "Service Unavailable",
          });
        });
      })
  );
});

// Background sync for offline operations
self.addEventListener("sync", (event) => {
  console.log("Background sync:", event.tag);

  if (event.tag === "sync-pending-ops") {
    event.waitUntil(syncPendingOperations());
  }
});

// Push notification event
self.addEventListener("push", (event) => {
  console.log("Push notification received");

  if (!event.data) {
    console.log("Push event but no data");
    return;
  }

  try {
    const data = event.data.json();
    const options = {
      body: data.body || "New update from Udhar Tracker",
      icon: "/icons/icon-192x192.png",
      badge: "/icons/badge-72x72.png",
      tag: data.tag || "udhar-notification",
      data: data.data || {},
      actions: data.actions || [],
    };

    event.waitUntil(
      self.registration.showNotification(data.title || "Udhar Tracker", options)
    );
  } catch (error) {
    console.error("Error handling push:", error);

    // Fallback notification
    event.waitUntil(
      self.registration.showNotification("Udhar Tracker", {
        body: "You have new updates",
        icon: "/icons/icon-192x192.png",
      })
    );
  }
});

// Notification click event
self.addEventListener("notificationclick", (event) => {
  console.log("Notification clicked:", event.notification.tag);

  event.notification.close();

  const urlToOpen = event.notification.data?.url || "/";

  event.waitUntil(
    clients
      .matchAll({
        type: "window",
        includeUncontrolled: true,
      })
      .then((windowClients) => {
        // Check if there's already a window/tab open
        for (let client of windowClients) {
          if (client.url === urlToOpen && "focus" in client) {
            return client.focus();
          }
        }

        // If no window/tab is open, open a new one
        if (clients.openWindow) {
          return clients.openWindow(urlToOpen);
        }
      })
  );
});

// Helper function to sync pending operations
async function syncPendingOperations() {
  try {
    // Get pending operations from IndexedDB
    const db = await openIndexedDB();
    const pendingOps = await getAllPendingOperations(db);

    console.log(`Syncing ${pendingOps.length} pending operations`);

    // Sync each operation
    for (const op of pendingOps) {
      try {
        await syncOperation(op);
        await removePendingOperation(db, op.id);
        console.log(`Synced operation ${op.id}`);
      } catch (error) {
        console.error(`Failed to sync operation ${op.id}:`, error);
        await updateOperationStatus(db, op.id, "failed", error.message);
      }
    }

    // Show notification if any operations were synced
    if (pendingOps.length > 0) {
      await self.registration.showNotification("Udhar Tracker", {
        body: `Synced ${pendingOps.length} pending item${
          pendingOps.length !== 1 ? "s" : ""
        }`,
        icon: "/icons/icon-192x192.png",
        tag: "sync-complete",
      });
    }
  } catch (error) {
    console.error("Background sync failed:", error);
  }
}

// IndexedDB helper functions
function openIndexedDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("udhar-offline-db", 1);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
}

function getAllPendingOperations(db) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(["pending-operations"], "readonly");
    const store = transaction.objectStore("pending-operations");
    const request = store.getAll();

    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const ops = request.result || [];
      // Filter for pending operations only
      resolve(ops.filter((op) => op.status === "pending"));
    };
  });
}

function removePendingOperation(db, id) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(["pending-operations"], "readwrite");
    const store = transaction.objectStore("pending-operations");
    const request = store.delete(id);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(true);
  });
}

function updateOperationStatus(db, id, status, error = null) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(["pending-operations"], "readwrite");
    const store = transaction.objectStore("pending-operations");
    const getRequest = store.get(id);

    getRequest.onsuccess = () => {
      const operation = getRequest.result;
      if (operation) {
        operation.status = status;
        if (error) operation.error = error;
        operation.updatedAt = new Date().toISOString();

        const updateRequest = store.put(operation);
        updateRequest.onerror = () => reject(updateRequest.error);
        updateRequest.onsuccess = () => resolve(true);
      } else {
        resolve(false);
      }
    };

    getRequest.onerror = () => reject(getRequest.error);
  });
}

// Sync individual operation with server
async function syncOperation(operation) {
  const { type, data } = operation;
  const token = await getToken();

  let response;
  switch (type) {
    case "addCredit":
      response = await fetch("/api/credits", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });
      break;

    case "updateCredit":
      response = await fetch(`/api/credits/${data.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data.updates),
      });
      break;

    case "deleteCredit":
      response = await fetch(`/api/credits/${data.id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      break;

    default:
      throw new Error(`Unknown operation type: ${type}`);
  }

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }

  return response.json();
}

// Get token from IndexedDB
async function getToken() {
  return new Promise((resolve) => {
    // Try to get from localStorage via postMessage
    self.clients.matchAll().then((clients) => {
      if (clients.length > 0) {
        clients[0].postMessage({ type: "GET_TOKEN" });
      }
      // Fallback to checking IndexedDB
      resolve("stored-token"); // You'll need to implement actual token storage
    });
  });
}
