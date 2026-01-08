import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import {
  FaBell,
  FaPalette,
  FaLanguage,
  FaDownload,
  FaTrash,
} from "react-icons/fa";
import { storageService, offlineService } from "../../services";

const Settings = () => {
  const [settings, setSettings] = useState(storageService.getAppSettings());
  const [isExporting, setIsExporting] = useState(false);
  const [storageUsage, setStorageUsage] = useState(0);

  useEffect(() => {
    calculateStorageUsage();
  }, []);

  const calculateStorageUsage = () => {
    let total = 0;
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      const value = localStorage.getItem(key);
      total += key.length + (value ? value.length : 0);
    }
    setStorageUsage(total / 1024); // Convert to KB
  };

  const handleSettingChange = (key, value) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    storageService.updateAppSettings(newSettings);
    toast.success("Settings updated");
  };

  const handleExportData = async () => {
    setIsExporting(true);
    try {
      // This would call your export API
      toast.success("Export started. You will receive a download link.");
    } catch (error) {
      toast.error("Failed to export data");
    } finally {
      setIsExporting(false);
    }
  };

  const handleClearCache = () => {
    if (
      window.confirm(
        "Are you sure you want to clear all cached data? This will not delete your account data."
      )
    ) {
      storageService.clearExpiredCache();
      toast.success("Cache cleared successfully");
      calculateStorageUsage();
    }
  };

  const handleClearOfflineData = async () => {
    if (
      window.confirm(
        "Are you sure you want to clear all offline data? This will delete pending operations."
      )
    ) {
      try {
        await offlineService.clearAll();
        toast.success("Offline data cleared successfully");
      } catch (error) {
        toast.error("Failed to clear offline data");
      }
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">App Settings</h1>
        <p className="text-gray-600">Customize your Udhar Tracker experience</p>
      </div>

      <div className="space-y-6">
        {/* Theme Settings */}
        <div className="card">
          <div className="flex items-center mb-4">
            <FaPalette className="h-5 w-5 text-primary-600 mr-3" />
            <h2 className="text-lg font-semibold">Theme & Display</h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Theme
              </label>
              <div className="flex space-x-3">
                {["light", "dark", "auto"].map((theme) => (
                  <button
                    key={theme}
                    onClick={() => handleSettingChange("theme", theme)}
                    className={`px-4 py-2 rounded-lg border ${
                      settings.theme === theme
                        ? "bg-primary-100 border-primary-300 text-primary-700"
                        : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    {theme.charAt(0).toUpperCase() + theme.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date Format
              </label>
              <select
                value={settings.dateFormat}
                onChange={(e) =>
                  handleSettingChange("dateFormat", e.target.value)
                }
                className="input-field"
              >
                <option value="dd/MM/yyyy">DD/MM/YYYY</option>
                <option value="MM/dd/yyyy">MM/DD/YYYY</option>
                <option value="yyyy-MM-dd">YYYY-MM-DD</option>
              </select>
            </div>
          </div>
        </div>

        {/* Notification Settings */}
        <div className="card">
          <div className="flex items-center mb-4">
            <FaBell className="h-5 w-5 text-primary-600 mr-3" />
            <h2 className="text-lg font-semibold">Notifications</h2>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900">Push Notifications</p>
                <p className="text-sm text-gray-500">
                  Receive notifications for new credits
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.notifications}
                  onChange={(e) =>
                    handleSettingChange("notifications", e.target.checked)
                  }
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
              </label>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900">Email Notifications</p>
                <p className="text-sm text-gray-500">Receive email summaries</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.emailNotifications || false}
                  onChange={(e) =>
                    handleSettingChange("emailNotifications", e.target.checked)
                  }
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
              </label>
            </div>
          </div>
        </div>

        {/* Offline Settings */}
        <div className="card">
          <div className="flex items-center mb-4">
            <FaDownload className="h-5 w-5 text-primary-600 mr-3" />
            <h2 className="text-lg font-semibold">Offline & Storage</h2>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900">Offline Mode</p>
                <p className="text-sm text-gray-500">
                  Enable offline data storage
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.offlineMode}
                  onChange={(e) =>
                    handleSettingChange("offlineMode", e.target.checked)
                  }
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
              </label>
            </div>

            <div>
              <p className="font-medium text-gray-900 mb-2">Storage Usage</p>
              <div className="bg-gray-100 rounded-lg p-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-gray-600">Local Storage</span>
                  <span className="text-sm font-medium">
                    {storageUsage.toFixed(2)} KB
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-primary-600 h-2 rounded-full"
                    style={{ width: `${Math.min(storageUsage / 100, 100)}%` }}
                  ></div>
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  Cleared automatically when storage is full
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <button
                onClick={handleClearCache}
                className="btn-secondary flex items-center justify-center space-x-2"
              >
                <FaTrash />
                <span>Clear Cache</span>
              </button>
              <button
                onClick={handleClearOfflineData}
                className="btn-secondary flex items-center justify-center space-x-2"
              >
                <FaTrash />
                <span>Clear Offline Data</span>
              </button>
            </div>
          </div>
        </div>

        {/* Data Management */}
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">Data Management</h2>

          <div className="space-y-4">
            <div>
              <p className="font-medium text-gray-900 mb-2">Export Data</p>
              <p className="text-sm text-gray-500 mb-3">
                Download all your data in CSV or JSON format
              </p>
              <div className="flex space-x-3">
                <button
                  onClick={handleExportData}
                  disabled={isExporting}
                  className="btn-primary flex items-center space-x-2"
                >
                  <FaDownload />
                  <span>
                    {isExporting ? "Exporting..." : "Export All Data"}
                  </span>
                </button>
                <select className="input-field">
                  <option value="csv">CSV Format</option>
                  <option value="json">JSON Format</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* PWA Settings */}
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">PWA Settings</h2>

          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
              <div>
                <p className="font-medium text-blue-700">App Installation</p>
                <p className="text-sm text-blue-600">
                  {window.matchMedia("(display-mode: standalone)").matches
                    ? "App is installed"
                    : "Install available"}
                </p>
              </div>
              {!window.matchMedia("(display-mode: standalone)").matches && (
                <button
                  onClick={() => {
                    if (window.deferredPrompt) {
                      window.deferredPrompt.prompt();
                    }
                  }}
                  className="btn-primary text-sm"
                >
                  Install App
                </button>
              )}
            </div>

            <div className="p-3 bg-green-50 rounded-lg">
              <p className="font-medium text-green-700">Service Worker</p>
              <p className="text-sm text-green-600">
                Service worker is{" "}
                {navigator.serviceWorker?.controller ? "active" : "inactive"}
              </p>
            </div>
          </div>
        </div>

        {/* About */}
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">About Udhar Tracker</h2>

          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Version</span>
              <span className="font-medium">1.0.0</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Build Date</span>
              <span className="font-medium">
                {new Date().toLocaleDateString()}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Environment</span>
              <span className="font-medium">{import.meta.env.MODE}</span>
            </div>
            <div className="pt-3 border-t border-gray-200">
              <p className="text-gray-600">
                © {new Date().getFullYear()} Udhar Tracker. All rights reserved.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
