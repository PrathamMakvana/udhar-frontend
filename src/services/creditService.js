import api from "./api";

// Customer: Get my credits
const getMyCredits = async (filters = {}) => {
  try {
    const params = new URLSearchParams();

    // Add filter params if provided
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        params.append(key, value);
      }
    });

    const queryString = params.toString();
    const url = `/credits/my${queryString ? `?${queryString}` : ""}`;

    const response = await api.get(url);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Failed to fetch your credits" };
  }
};

// Shopkeeper: Get customer credits (same as in customerService but different endpoint)
const getCustomerCredits = async (customerId) => {
  try {
    const response = await api.get(`/credits/customer/${customerId}`);
    return response.data;
  } catch (error) {
    throw (
      error.response?.data || { message: "Failed to fetch customer credits" }
    );
  }
};

// Add credit item (works for both shopkeeper and customer)
const addCreditItem = async (creditData) => {
  try {
    const response = await api.post("/credits", creditData);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Failed to add credit item" };
  }
};

// Update credit item
const updateCreditItem = async (id, creditData) => {
  try {
    const response = await api.put(`/credits/${id}`, creditData);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Failed to update credit item" };
  }
};

// Delete credit item
const deleteCreditItem = async (id) => {
  try {
    const response = await api.delete(`/credits/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Failed to delete credit item" };
  }
};

// Mark credit as paid/unpaid (shopkeeper only)
const markAsPaid = async (id, isPaid) => {
  try {
    const response = await api.patch(`/credits/${id}/paid`, { isPaid });
    return response.data;
  } catch (error) {
    throw (
      error.response?.data || { message: "Failed to update payment status" }
    );
  }
};

// Delete all credits for a customer (shopkeeper only)
const deleteAllCustomerCredits = async (customerId) => {
  try {
    const response = await api.delete(`/credits/customer/${customerId}/all`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Failed to delete all credits" };
  }
};

// Get credit summary for dashboard
const getCreditSummary = async () => {
  try {
    const response = await api.get("/credits/summary");
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Failed to fetch credit summary" };
  }
};

// Search credits across all customers (shopkeeper only)
const searchCredits = async (searchTerm, filters = {}) => {
  try {
    const params = new URLSearchParams({ q: searchTerm });

    // Add filter params if provided
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        params.append(key, value);
      }
    });

    const response = await api.get("/credits/search", { params });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Failed to search credits" };
  }
};

export default {
  getMyCredits,
  getCustomerCredits,
  addCreditItem,
  updateCreditItem,
  deleteCreditItem,
  markAsPaid,
  deleteAllCustomerCredits,
  getCreditSummary,
  searchCredits,
};
