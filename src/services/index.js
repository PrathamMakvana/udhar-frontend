import api from "./api";
import authService from "./authService";
import customerService from "./customerService";
import creditService from "./creditService";
import shopkeeperService from "./shopkeeperService";
import offlineService from "./offlineService";
import storageService from "./storageService";

// Initialize offline service
if (typeof window !== "undefined") {
  // Initialize network listeners
  offlineService.initNetworkListeners((status) => {
    console.log(`Network status changed: ${status}`);

    // Update UI based on network status
    const event = new CustomEvent("network-status", { detail: { status } });
    window.dispatchEvent(event);
  });
}

// Combined service exports
export {
  api,
  authService,
  customerService,
  creditService,
  shopkeeperService,
  offlineService,
  storageService,
};

// Default export for convenience
export default {
  api,
  auth: authService,
  customer: customerService,
  credit: creditService,
  shopkeeper: shopkeeperService,
  offline: offlineService,
  storage: storageService,
};
