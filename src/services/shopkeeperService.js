import api from "./api";

const getDashboard = async () => {
  try {
    const response = await api.get("/shopkeeper/dashboard");
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Failed to fetch dashboard" };
  }
};

const getStatistics = async (period = "monthly") => {
  try {
    const response = await api.get("/shopkeeper/statistics", {
      params: { period },
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Failed to fetch statistics" };
  }
};

// Get recent activities
const getRecentActivities = async (limit = 10) => {
  try {
    const response = await api.get("/shopkeeper/activities", {
      params: { limit },
    });
    return response.data;
  } catch (error) {
    throw (
      error.response?.data || { message: "Failed to fetch recent activities" }
    );
  }
};

// Get sales report
const getSalesReport = async (startDate, endDate) => {
  try {
    const response = await api.get("/shopkeeper/sales-report", {
      params: {
        startDate:
          startDate ||
          new Date(new Date().setDate(new Date().getDate() - 30))
            .toISOString()
            .split("T")[0],
        endDate: endDate || new Date().toISOString().split("T")[0],
      },
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Failed to fetch sales report" };
  }
};

// Get top customers
const getTopCustomers = async (limit = 5, period = "month") => {
  try {
    const response = await api.get("/shopkeeper/top-customers", {
      params: { limit, period },
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Failed to fetch top customers" };
  }
};

// Get overdue payments
const getOverduePayments = async () => {
  try {
    const response = await api.get("/shopkeeper/overdue-payments");
    return response.data;
  } catch (error) {
    throw (
      error.response?.data || { message: "Failed to fetch overdue payments" }
    );
  }
};

// Export data
const exportData = async (format = "csv", type = "all") => {
  try {
    const response = await api.get("/shopkeeper/export", {
      params: { format, type },
      responseType: "blob", // Important for file downloads
    });

    // Create download link
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute(
      "download",
      `udhar-data-${type}-${new Date().toISOString().split("T")[0]}.${format}`
    );
    document.body.appendChild(link);
    link.click();
    link.remove();

    return { success: true };
  } catch (error) {
    throw error.response?.data || { message: "Failed to export data" };
  }
};

// Backup data
const backupData = async () => {
  try {
    const response = await api.get("/shopkeeper/backup");
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Failed to backup data" };
  }
};

// Get system status
const getSystemStatus = async () => {
  try {
    const response = await api.get("/shopkeeper/status");
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Failed to fetch system status" };
  }
};

export default {
  getDashboard,
  getStatistics,
  getRecentActivities,
  getSalesReport,
  getTopCustomers,
  getOverduePayments,
  exportData,
  backupData,
  getSystemStatus,
};
