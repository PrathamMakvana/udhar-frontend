import React, { useState, useEffect } from "react";
import { FaWifi, FaWifiSlash, FaSync } from "react-icons/fa";
import { offlineService } from "../services";

const OfflineIndicator = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [pendingOps, setPendingOps] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    // Listen to network status changes
    const handleNetworkChange = (event) => {
      setIsOnline(event.detail.status === "online");
    };

    window.addEventListener("network-status", handleNetworkChange);

    // Initial check
    checkPendingOperations();

    // Check every 30 seconds
    const interval = setInterval(checkPendingOperations, 30000);

    return () => {
      window.removeEventListener("network-status", handleNetworkChange);
      clearInterval(interval);
    };
  }, []);

  const checkPendingOperations = async () => {
    try {
      const operations = await offlineService.getPendingOperations();
      setPendingOps(operations.length);
    } catch (error) {
      console.error("Failed to check pending operations:", error);
    }
  };

  const handleSync = async () => {
    if (!isOnline || isSyncing) return;

    setIsSyncing(true);
    try {
      const result = await offlineService.syncPendingOperations();
      await checkPendingOperations();

      // Show success message
      if (result.synced > 0) {
        // You can add a toast notification here
        console.log(`Synced ${result.synced} operations`);
      }
    } catch (error) {
      console.error("Sync failed:", error);
    } finally {
      setIsSyncing(false);
    }
  };

  if (isOnline && pendingOps === 0) {
    return null; // Don't show anything when online and no pending ops
  }

  return (
    <div
      className={`fixed bottom-4 right-4 z-50 ${
        isOnline ? "bg-blue-500" : "bg-red-500"
      } text-white px-4 py-2 rounded-lg shadow-lg flex items-center space-x-3`}
    >
      <div className="flex items-center space-x-2">
        {isOnline ? (
          <>
            <FaWifi className="h-4 w-4" />
            <span className="text-sm">Online</span>
          </>
        ) : (
          <>
            <FaWifiSlash className="h-4 w-4" />
            <span className="text-sm">Offline</span>
          </>
        )}
      </div>

      {pendingOps > 0 && (
        <>
          <div className="h-4 w-px bg-white/50" />
          <div className="flex items-center space-x-2">
            <div className="h-2 w-2 bg-yellow-400 rounded-full animate-pulse" />
            <span className="text-sm">
              {pendingOps} pending {pendingOps === 1 ? "item" : "items"}
            </span>
          </div>
        </>
      )}

      {isOnline && pendingOps > 0 && (
        <>
          <div className="h-4 w-px bg-white/50" />
          <button
            onClick={handleSync}
            disabled={isSyncing}
            className="flex items-center space-x-1 text-sm hover:opacity-80 disabled:opacity-50"
          >
            <FaSync className={`h-3 w-3 ${isSyncing ? "animate-spin" : ""}`} />
            <span>{isSyncing ? "Syncing..." : "Sync Now"}</span>
          </button>
        </>
      )}
    </div>
  );
};

export default OfflineIndicator;
