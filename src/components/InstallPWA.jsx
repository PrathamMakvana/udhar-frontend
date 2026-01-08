import React, { useState, useEffect } from "react";
import {
  FaDownload,
  FaTimes,
  FaMobileAlt,
  FaChrome,
  FaSafari,
} from "react-icons/fa";

const InstallPWA = () => {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [showInstall, setShowInstall] = useState(false);

  useEffect(() => {
    // Check if running as standalone PWA
    setIsStandalone(window.matchMedia("(display-mode: standalone)").matches);

    // Check if iOS
    const userAgent = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(userAgent));

    // Handle beforeinstallprompt event
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);

      // Show install prompt if not already installed and not recently dismissed
      const dismissed = localStorage.getItem("pwa-dismissed");
      const dismissedTime = localStorage.getItem("pwa-dismissed-time");
      const oneWeekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;

      if (!dismissed || parseInt(dismissedTime) < oneWeekAgo) {
        setShowInstall(true);
      }
    };

    // Listen for app installed event
    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setShowInstall(false);
      console.log("PWA installed successfully");
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt
      );
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;

    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;

    if (outcome === "accepted") {
      console.log("User accepted the install prompt");
    } else {
      console.log("User dismissed the install prompt");
    }

    setDeferredPrompt(null);
    setShowInstall(false);
  };

  const handleDismiss = () => {
    setShowInstall(false);
    localStorage.setItem("pwa-dismissed", "true");
    localStorage.setItem("pwa-dismissed-time", Date.now().toString());
  };

  // Don't show if already installed or in iOS PWA mode
  if (isStandalone || (isIOS && window.navigator.standalone)) {
    return null;
  }

  // iOS instructions
  if (isIOS && showInstall) {
    return (
      <div className="fixed bottom-4 left-4 right-4 z-50 bg-white rounded-xl shadow-xl border border-gray-200 p-4 md:max-w-md md:left-auto md:right-4">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-semibold text-gray-900 flex items-center">
              <FaMobileAlt className="mr-2 text-primary-600" />
              Install Udhar Tracker App
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              For the best experience, install this app on your home screen.
            </p>
          </div>
          <button
            onClick={handleDismiss}
            className="text-gray-400 hover:text-gray-600"
          >
            <FaTimes />
          </button>
        </div>

        <div className="mt-4 space-y-3">
          <div className="flex items-start space-x-3">
            <div className="bg-blue-100 p-2 rounded-lg">
              <FaSafari className="h-5 w-5 text-blue-600" />
            </div>
            <div className="flex-1">
              <p className="font-medium text-sm">1. Tap the Share button</p>
              <p className="text-xs text-gray-500">
                It's at the bottom of Safari
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <div className="bg-blue-100 p-2 rounded-lg">
              <FaPlus className="h-5 w-5 text-blue-600" />
            </div>
            <div className="flex-1">
              <p className="font-medium text-sm">2. Tap "Add to Home Screen"</p>
              <p className="text-xs text-gray-500">
                Scroll down to find this option
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <div className="bg-blue-100 p-2 rounded-lg">
              <FaMobileAlt className="h-5 w-5 text-blue-600" />
            </div>
            <div className="flex-1">
              <p className="font-medium text-sm">3. Tap "Add"</p>
              <p className="text-xs text-gray-500">
                Confirm to install the app
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4 flex justify-end">
          <button
            onClick={handleDismiss}
            className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800"
          >
            Maybe Later
          </button>
        </div>
      </div>
    );
  }

  // Android/Desktop install prompt
  if (deferredPrompt && showInstall) {
    return (
      <div className="fixed bottom-4 left-4 right-4 z-50 bg-white rounded-xl shadow-xl border border-gray-200 p-4 md:max-w-md md:left-auto md:right-4">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-semibold text-gray-900 flex items-center">
              <FaDownload className="mr-2 text-primary-600" />
              Install Udhar Tracker App
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              Install this app for quick access and offline use.
            </p>
          </div>
          <button
            onClick={handleDismiss}
            className="text-gray-400 hover:text-gray-600"
          >
            <FaTimes />
          </button>
        </div>

        <div className="mt-4 flex items-center space-x-3">
          <div className="flex-1">
            <p className="text-sm text-gray-700">
              Get app-like experience with offline support and push
              notifications.
            </p>
          </div>
        </div>

        <div className="mt-4 flex space-x-3">
          <button
            onClick={handleDismiss}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Not Now
          </button>
          <button
            onClick={handleInstallClick}
            className="flex-1 px-4 py-2 bg-primary-600 rounded-lg text-sm font-medium text-white hover:bg-primary-700 flex items-center justify-center space-x-2"
          >
            <FaDownload className="h-4 w-4" />
            <span>Install App</span>
          </button>
        </div>
      </div>
    );
  }

  return null;
};

export default InstallPWA;
