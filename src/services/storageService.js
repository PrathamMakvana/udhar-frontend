// Service for handling PWA storage (localStorage, sessionStorage, IndexedDB)

const StorageService = {
  // Local Storage Methods
  setLocalItem(key, value) {
    try {
      const serializedValue =
        typeof value === "object" ? JSON.stringify(value) : value;
      localStorage.setItem(key, serializedValue);
      return true;
    } catch (error) {
      console.error("Error saving to localStorage:", error);
      return false;
    }
  },

  getLocalItem(key, defaultValue = null) {
    try {
      const item = localStorage.getItem(key);
      if (!item) return defaultValue;

      // Try to parse as JSON, if fails return as string
      try {
        return JSON.parse(item);
      } catch {
        return item;
      }
    } catch (error) {
      console.error("Error reading from localStorage:", error);
      return defaultValue;
    }
  },

  removeLocalItem(key) {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error("Error removing from localStorage:", error);
      return false;
    }
  },

  clearLocal() {
    try {
      localStorage.clear();
      return true;
    } catch (error) {
      console.error("Error clearing localStorage:", error);
      return false;
    }
  },

  // Session Storage Methods
  setSessionItem(key, value) {
    try {
      const serializedValue =
        typeof value === "object" ? JSON.stringify(value) : value;
      sessionStorage.setItem(key, serializedValue);
      return true;
    } catch (error) {
      console.error("Error saving to sessionStorage:", error);
      return false;
    }
  },

  getSessionItem(key, defaultValue = null) {
    try {
      const item = sessionStorage.getItem(key);
      if (!item) return defaultValue;

      try {
        return JSON.parse(item);
      } catch {
        return item;
      }
    } catch (error) {
      console.error("Error reading from sessionStorage:", error);
      return defaultValue;
    }
  },

  removeSessionItem(key) {
    try {
      sessionStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error("Error removing from sessionStorage:", error);
      return false;
    }
  },

  clearSession() {
    try {
      sessionStorage.clear();
      return true;
    } catch (error) {
      console.error("Error clearing sessionStorage:", error);
      return false;
    }
  },

  // Cache Methods for PWA
  async cacheData(key, data, expiryHours = 24) {
    const cacheItem = {
      data,
      timestamp: Date.now(),
      expiry: expiryHours * 60 * 60 * 1000, // Convert to milliseconds
    };

    return this.setLocalItem(`cache_${key}`, cacheItem);
  },

  async getCachedData(key) {
    const cacheItem = this.getLocalItem(`cache_${key}`);

    if (!cacheItem) return null;

    const now = Date.now();
    const isExpired = now - cacheItem.timestamp > cacheItem.expiry;

    if (isExpired) {
      this.removeLocalItem(`cache_${key}`);
      return null;
    }

    return cacheItem.data;
  },

  async clearExpiredCache() {
    const keys = Object.keys(localStorage);
    const now = Date.now();

    keys.forEach((key) => {
      if (key.startsWith("cache_")) {
        try {
          const cacheItem = this.getLocalItem(key);
          if (cacheItem && now - cacheItem.timestamp > cacheItem.expiry) {
            this.removeLocalItem(key);
          }
        } catch (error) {
          console.error("Error clearing expired cache:", error);
        }
      }
    });
  },

  // User-specific storage methods
  setUserData(key, value) {
    const user = this.getLocalItem("user");
    if (!user || !user.id) return false;

    return this.setLocalItem(`user_${user.id}_${key}`, value);
  },

  getUserData(key, defaultValue = null) {
    const user = this.getLocalItem("user");
    if (!user || !user.id) return defaultValue;

    return this.getLocalItem(`user_${user.id}_${key}`, defaultValue);
  },

  removeUserData(key) {
    const user = this.getLocalItem("user");
    if (!user || !user.id) return false;

    return this.removeLocalItem(`user_${user.id}_${key}`);
  },

  clearUserData() {
    const user = this.getLocalItem("user");
    if (!user || !user.id) return false;

    const keys = Object.keys(localStorage);
    keys.forEach((key) => {
      if (key.startsWith(`user_${user.id}_`)) {
        this.removeLocalItem(key);
      }
    });

    return true;
  },

  // App settings
  getAppSettings() {
    const defaultSettings = {
      theme: "light",
      language: "en",
      currency: "₹",
      dateFormat: "dd/MM/yyyy",
      notifications: true,
      offlineMode: true,
    };

    return this.getLocalItem("app_settings", defaultSettings);
  },

  updateAppSettings(settings) {
    const currentSettings = this.getAppSettings();
    const newSettings = { ...currentSettings, ...settings };
    return this.setLocalItem("app_settings", newSettings);
  },

  // Last sync timestamp
  setLastSync(timestamp = Date.now()) {
    return this.setLocalItem("last_sync", timestamp);
  },

  getLastSync() {
    return this.getLocalItem("last_sync", 0);
  },

  // Check if data needs sync (e.g., older than 1 hour)
  needsSync(maxAgeHours = 1) {
    const lastSync = this.getLastSync();
    const now = Date.now();
    const maxAgeMs = maxAgeHours * 60 * 60 * 1000;

    return now - lastSync > maxAgeMs;
  },

  // Clear all app data (logout)
  clearAllAppData() {
    this.clearLocal();
    this.clearSession();
    console.log("All app data cleared");
    return true;
  },
};

export default StorageService;
