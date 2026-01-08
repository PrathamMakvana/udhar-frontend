export const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";
export const APP_NAME = import.meta.env.VITE_APP_NAME || "Udhar Tracker";
export const APP_VERSION = import.meta.env.VITE_APP_VERSION || "1.0.0";

export const ROLES = {
  SHOPKEEPER: "SHOPKEEPER",
  CUSTOMER: "CUSTOMER",
};

export const CREDIT_STATUS = {
  PENDING: "pending",
  PAID: "paid",
};

export const CURRENCY_SYMBOL = "₹";

export const DATE_FORMATS = {
  DISPLAY: "dd/MM/yyyy",
  API: "yyyy-MM-dd",
  FULL: "dd MMM yyyy, hh:mm a",
};

export const STORAGE_KEYS = {
  USER: "user",
  TOKEN: "token",
  SETTINGS: "app_settings",
  LAST_SYNC: "last_sync",
};

export const OFFLINE_OPERATIONS = {
  ADD_CREDIT: "addCredit",
  UPDATE_CREDIT: "updateCredit",
  DELETE_CREDIT: "deleteCredit",
};

export const PWA_CONFIG = {
  CACHE_NAME: "udhar-tracker-v1.0.0",
  OFFLINE_URL: "/offline.html",
};
