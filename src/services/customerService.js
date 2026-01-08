import api from "./api";

const getCustomers = async () => {
  try {
    const response = await api.get("/customers");
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Failed to fetch customers" };
  }
};

const getCustomer = async (id) => {
  try {
    const response = await api.get(`/customers/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Failed to fetch customer" };
  }
};

const createCustomer = async (customerData) => {
  try {
    const response = await api.post("/customers", customerData);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Failed to create customer" };
  }
};

const updateCustomer = async (id, customerData) => {
  try {
    const response = await api.put(`/customers/${id}`, customerData);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Failed to update customer" };
  }
};

const deleteCustomer = async (id) => {
  try {
    const response = await api.delete(`/customers/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Failed to delete customer" };
  }
};

// Get customer credits (for shopkeeper view)
const getCustomerCredits = async (customerId, filters = {}) => {
  try {
    const params = new URLSearchParams();

    // Add filter params if provided
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        params.append(key, value);
      }
    });

    const queryString = params.toString();
    const url = `/credits/customer/${customerId}${
      queryString ? `?${queryString}` : ""
    }`;

    const response = await api.get(url);
    return response.data;
  } catch (error) {
    throw (
      error.response?.data || { message: "Failed to fetch customer credits" }
    );
  }
};

// Get customer summary/statistics
const getCustomerSummary = async (customerId) => {
  try {
    const response = await api.get(`/customers/${customerId}/summary`);
    return response.data;
  } catch (error) {
    throw (
      error.response?.data || { message: "Failed to fetch customer summary" }
    );
  }
};

// Search customers
const searchCustomers = async (searchTerm) => {
  try {
    const response = await api.get("/customers/search", {
      params: { q: searchTerm },
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Failed to search customers" };
  }
};

// Get customers with outstanding balance
const getCustomersWithBalance = async () => {
  try {
    const response = await api.get("/customers/with-balance");
    return response.data;
  } catch (error) {
    throw (
      error.response?.data || {
        message: "Failed to fetch customers with balance",
      }
    );
  }
};

export default {
  getCustomers,
  getCustomer,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  getCustomerCredits,
  getCustomerSummary,
  searchCustomers,
  getCustomersWithBalance,
};
