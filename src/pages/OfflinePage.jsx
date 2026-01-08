import React, { useState, useEffect } from "react";
import { FaWifiSlash, FaSync, FaCloud, FaHistory } from "react-icons/fa";
import { offlineService } from "../services";

const OfflinePage = () => {
  const [pendingOps, setPendingOps] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSync, setLastSync] = useState(null);

  useEffect(() => {
    loadOfflineData();

    // Listen for network status changes
    const handleNetworkChange = () => {
      if (navigator.onLine) {
        // Auto-sync when coming online
        handleSync();
      }
    };

    window.addEventListener("online", handleNetworkChange);

    // Check every minute
    const interval = setInterval(loadOfflineData, 60000);

    return () => {
      window.removeEventListener("online", handleNetworkChange);
      clearInterval(interval);
    };
  }, []);

  const loadOfflineData = async () => {
    try {
      const operations = await offlineService.getPendingOperations();
      setPendingOps(operations.length);

      // Get last sync time
      const lastSyncTime = localStorage.getItem("last_sync");
      if (lastSyncTime) {
        setLastSync(new Date(parseInt(lastSyncTime)));
      }
    } catch (error) {
      console.error("Failed to load offline data:", error);
    }
  };

  const handleSync = async () => {
    if (!navigator.onLine || isSyncing) return;

    setIsSyncing(true);
    try {
      const result = await offlineService.syncPendingOperations();
      await loadOfflineData();

      if (result.synced > 0) {
        // Update last sync time
        localStorage.setItem("last_sync", Date.now().toString());
        setLastSync(new Date());

        // Show success message
        alert(`Successfully synced ${result.synced} item(s)`);
      }
    } catch (error) {
      console.error("Sync failed:", error);
      alert("Sync failed. Please try again.");
    } finally {
      setIsSyncing(false);
    }
  };

  const handleRetryConnection = () => {
    if (navigator.onLine) {
      window.location.reload();
    }
  };

  const formatTimeAgo = (date) => {
    if (!date) return "Never";

    const seconds = Math.floor((new Date() - date) / 1000);

    if (seconds < 60) return "Just now";
    if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
    return `${Math.floor(seconds / 86400)} days ago`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mb-4">
            <FaWifiSlash className="h-8 w-8 text-red-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            You're Offline
          </h1>
          <p className="text-gray-600">
            Please check your internet connection and try again.
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="space-y-4">
            {/* Pending Operations */}
            <div className="flex items-center justify-between p-4 bg-yellow-50 rounded-lg border border-yellow-200">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-yellow-100 rounded-lg">
                  <FaHistory className="h-5 w-5 text-yellow-600" />
                </div>
                <div>
                  <p className="font-medium text-yellow-700">
                    Pending Operations
                  </p>
                  <p className="text-sm text-yellow-600">
                    {pendingOps} item{pendingOps !== 1 ? "s" : ""} waiting to
                    sync
                  </p>
                </div>
              </div>
              <div className="text-right">
                <div
                  className={`h-2 w-2 rounded-full ${
                    pendingOps > 0
                      ? "bg-yellow-500 animate-pulse"
                      : "bg-green-500"
                  }`}
                />
              </div>
            </div>

            {/* Last Sync */}
            <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <FaCloud className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="font-medium text-blue-700">Last Sync</p>
                  <p className="text-sm text-blue-600">
                    {formatTimeAgo(lastSync)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-6 space-y-3">
            <button
              onClick={handleSync}
              disabled={!navigator.onLine || isSyncing || pendingOps === 0}
              className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
            >
              <FaSync
                className={`h-5 w-5 ${isSyncing ? "animate-spin" : ""}`}
              />
              <span>
                {isSyncing
                  ? "Syncing..."
                  : `Sync ${pendingOps} Item${pendingOps !== 1 ? "s" : ""}`}
              </span>
            </button>

            <button
              onClick={handleRetryConnection}
              className="w-full px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
            >
              Retry Connection
            </button>
          </div>
        </div>

        {/* Offline Tips */}
        <div className="bg-gray-50 rounded-xl border border-gray-200 p-6">
          <h3 className="font-semibold text-gray-900 mb-4">
            What you can do offline:
          </h3>
          <ul className="space-y-3">
            <li className="flex items-start">
              <div className="flex-shrink-0 h-5 w-5 text-green-500 mt-0.5">
                ✓
              </div>
              <span className="ml-2 text-sm text-gray-600">
                View previously loaded customer data
              </span>
            </li>
            <li className="flex items-start">
              <div className="flex-shrink-0 h-5 w-5 text-green-500 mt-0.5">
                ✓
              </div>
              <span className="ml-2 text-sm text-gray-600">
                Add new credit items (will sync when online)
              </span>
            </li>
            <li className="flex items-start">
              <div className="flex-shrink-0 h-5 w-5 text-green-500 mt-0.5">
                ✓
              </div>
              <span className="ml-2 text-sm text-gray-600">
                Update existing records locally
              </span>
            </li>
            <li className="flex items-start">
              <div className="flex-shrink-0 h-5 w-5 text-green-500 mt-0.5">
                ✓
              </div>
              <span className="ml-2 text-sm text-gray-600">
                Access installed app features
              </span>
            </li>
          </ul>
        </div>

        {/* Connection Status */}
        <div className="mt-6 text-center">
          <div
            className={`inline-flex items-center px-3 py-1 rounded-full text-sm ${
              navigator.onLine
                ? "bg-green-100 text-green-800"
                : "bg-red-100 text-red-800"
            }`}
          >
            <div
              className={`h-2 w-2 rounded-full mr-2 ${
                navigator.onLine ? "bg-green-500" : "bg-red-500"
              }`}
            />
            {navigator.onLine
              ? "Connection restored!"
              : "No internet connection"}
          </div>
          {navigator.onLine && (
            <p className="text-sm text-gray-500 mt-2">
              You're back online! The app will sync automatically.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default OfflinePage;
