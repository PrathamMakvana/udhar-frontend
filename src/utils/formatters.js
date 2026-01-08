import { format, formatDistance, formatRelative, parseISO } from "date-fns";
import { CURRENCY_SYMBOL, DATE_FORMATS } from "./constants";

export const formatCurrency = (amount) => {
  if (amount === null || amount === undefined) return `${CURRENCY_SYMBOL}0`;
  return `${CURRENCY_SYMBOL}${amount.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

export const formatDate = (date, formatType = "DISPLAY") => {
  if (!date) return "N/A";

  const dateObj = date instanceof Date ? date : new Date(date);

  if (isNaN(dateObj.getTime())) return "Invalid Date";

  return format(dateObj, DATE_FORMATS[formatType] || formatType);
};

export const formatRelativeDate = (date) => {
  if (!date) return "N/A";

  const dateObj = date instanceof Date ? date : new Date(date);

  if (isNaN(dateObj.getTime())) return "Invalid Date";

  return formatDistance(dateObj, new Date(), { addSuffix: true });
};

export const formatPhoneNumber = (phone) => {
  if (!phone) return "N/A";

  const cleaned = phone.replace(/\D/g, "");

  if (cleaned.length === 10) {
    return `+91 ${cleaned.slice(0, 5)} ${cleaned.slice(5)}`;
  }

  return phone;
};

export const truncateText = (text, maxLength = 50) => {
  if (!text) return "";
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + "...";
};

export const capitalize = (text) => {
  if (!text) return "";
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
};

export const formatStatus = (status) => {
  const statusMap = {
    pending: {
      text: "Pending",
      color: "red",
      bg: "red-100",
      textColor: "red-800",
    },
    paid: {
      text: "Paid",
      color: "green",
      bg: "green-100",
      textColor: "green-800",
    },
    active: {
      text: "Active",
      color: "green",
      bg: "green-100",
      textColor: "green-800",
    },
    inactive: {
      text: "Inactive",
      color: "red",
      bg: "red-100",
      textColor: "red-800",
    },
    SHOPKEEPER: {
      text: "Shopkeeper",
      color: "blue",
      bg: "blue-100",
      textColor: "blue-800",
    },
    CUSTOMER: {
      text: "Customer",
      color: "green",
      bg: "green-100",
      textColor: "green-800",
    },
  };

  const statusInfo = statusMap[status] || {
    text: status,
    color: "gray",
    bg: "gray-100",
    textColor: "gray-800",
  };

  return {
    text: statusInfo.text,
    className: `px-2 py-1 text-xs rounded-full bg-${statusInfo.bg} text-${statusInfo.textColor}`,
  };
};

export const calculateTotal = (items = []) => {
  return items.reduce((sum, item) => {
    const total = item.quantity * item.price;
    return sum + (isNaN(total) ? 0 : total);
  }, 0);
};

export const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

export const validatePhone = (phone) => {
  const re = /^[0-9]{10}$/;
  return re.test(phone.replace(/\D/g, ""));
};
