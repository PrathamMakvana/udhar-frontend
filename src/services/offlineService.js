// Service for handling offline operations
class OfflineService {
  constructor() {
    this.dbName = "udhar-offline-db";
    this.storeName = "pending-operations";
    this.initDB();
  }

  async initDB() {
    if (!("indexedDB" in window)) {
      console.warn("IndexedDB not supported. Offline features disabled.");
      return;
    }

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, 1);

      request.onerror = () => {
        console.error("Failed to open IndexedDB");
        reject(request.error);
      };

      request.onsuccess = () => {
        this.db = request.result;
        console.log("IndexedDB initialized");
        resolve(this.db);
      };

      request.onupgradeneeded = (event) => {
        const db = event.target.result;

        // Create object store for pending operations
        if (!db.objectStoreNames.contains(this.storeName)) {
          const store = db.createObjectStore(this.storeName, {
            keyPath: "id",
            autoIncrement: true,
          });

          // Create indexes for efficient queries
          store.createIndex("type", "type", { unique: false });
          store.createIndex("status", "status", { unique: false });
          store.createIndex("createdAt", "createdAt", { unique: false });
        }
      };
    });
  }

  // Store pending operation
  async storePendingOperation(operation) {
    if (!this.db) {
      console.warn("IndexedDB not initialized");
      return null;
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([this.storeName], "readwrite");
      const store = transaction.objectStore(this.storeName);

      const pendingOp = {
        ...operation,
        status: "pending",
        createdAt: new Date().toISOString(),
        retries: 0,
      };

      const request = store.add(pendingOp);

      request.onsuccess = () => {
        console.log("Operation stored for offline sync:", pendingOp);
        resolve(request.result);
      };

      request.onerror = () => {
        console.error("Failed to store operation:", request.error);
        reject(request.error);
      };
    });
  }

  // Get all pending operations
  async getPendingOperations(type = null) {
    if (!this.db) {
      return [];
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([this.storeName], "readonly");
      const store = transaction.objectStore(this.storeName);
      let request;

      if (type) {
        const index = store.index("type");
        request = index.getAll(type);
      } else {
        request = store.getAll();
      }

      request.onsuccess = () => {
        resolve(request.result || []);
      };

      request.onerror = () => {
        console.error("Failed to get pending operations:", request.error);
        reject(request.error);
      };
    });
  }

  // Remove pending operation
  async removePendingOperation(id) {
    if (!this.db) {
      return false;
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([this.storeName], "readwrite");
      const store = transaction.objectStore(this.storeName);
      const request = store.delete(id);

      request.onsuccess = () => {
        console.log("Operation removed from offline storage:", id);
        resolve(true);
      };

      request.onerror = () => {
        console.error("Failed to remove operation:", request.error);
        reject(request.error);
      };
    });
  }

  // Update operation status
  async updateOperationStatus(id, status, error = null) {
    if (!this.db) {
      return false;
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([this.storeName], "readwrite");
      const store = transaction.objectStore(this.storeName);
      const getRequest = store.get(id);

      getRequest.onsuccess = () => {
        const operation = getRequest.result;
        if (!operation) {
          reject(new Error("Operation not found"));
          return;
        }

        operation.status = status;
        if (error) {
          operation.error = error.message || String(error);
          operation.retries = (operation.retries || 0) + 1;
        }
        operation.updatedAt = new Date().toISOString();

        const updateRequest = store.put(operation);
        updateRequest.onsuccess = () => resolve(true);
        updateRequest.onerror = () => reject(updateRequest.error);
      };

      getRequest.onerror = () => reject(getRequest.error);
    });
  }

  // Sync pending operations when online
  async syncPendingOperations() {
    if (!navigator.onLine) {
      console.log("Offline - cannot sync");
      return { synced: 0, failed: 0 };
    }

    const pendingOps = await this.getPendingOperations();
    let synced = 0;
    let failed = 0;

    for (const op of pendingOps) {
      try {
        // Skip operations that have failed too many times
        if (op.retries >= 3) {
          await this.removePendingOperation(op.id);
          failed++;
          continue;
        }

        // Execute the operation based on type
        let success = false;
        switch (op.type) {
          case "addCredit":
            success = await this.syncAddCredit(op.data);
            break;
          case "updateCredit":
            success = await this.syncUpdateCredit(op.data);
            break;
          case "deleteCredit":
            success = await this.syncDeleteCredit(op.data);
            break;
          default:
            console.warn("Unknown operation type:", op.type);
        }

        if (success) {
          await this.removePendingOperation(op.id);
          synced++;
        } else {
          await this.updateOperationStatus(
            op.id,
            "failed",
            new Error("Sync failed")
          );
          failed++;
        }
      } catch (error) {
        console.error("Failed to sync operation:", op.id, error);
        await this.updateOperationStatus(op.id, "failed", error);
        failed++;
      }
    }

    return { synced, failed };
  }

  // Sync specific operations (these would use your actual API calls)
  async syncAddCredit(creditData) {
    // This would call your actual API
    // For now, we'll simulate success
    console.log("Syncing add credit:", creditData);
    return true;
  }

  async syncUpdateCredit(updateData) {
    console.log("Syncing update credit:", updateData);
    return true;
  }

  async syncDeleteCredit(deleteData) {
    console.log("Syncing delete credit:", deleteData);
    return true;
  }

  // Check if online
  isOnline() {
    return navigator.onLine;
  }

  // Add event listeners for online/offline status
  initNetworkListeners(callback) {
    window.addEventListener("online", () => {
      console.log("App is online");
      if (callback) callback("online");
      this.syncPendingOperations();
    });

    window.addEventListener("offline", () => {
      console.log("App is offline");
      if (callback) callback("offline");
    });
  }

  // Clear all offline data
  async clearAll() {
    if (!this.db) {
      return false;
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([this.storeName], "readwrite");
      const store = transaction.objectStore(this.storeName);
      const request = store.clear();

      request.onsuccess = () => {
        console.log("All offline data cleared");
        resolve(true);
      };

      request.onerror = () => {
        console.error("Failed to clear offline data:", request.error);
        reject(request.error);
      };
    });
  }
}

// Create singleton instance
const offlineService = new OfflineService();

export default offlineService;
