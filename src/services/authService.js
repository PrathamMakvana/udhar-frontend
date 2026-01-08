import api from "./api";

const register = async (userData) => {
  try {
    const response = await api.post("/auth/register", userData);

    if (response.data.token) {
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));
    }

    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Registration failed" };
  }
};

const login = async (userData) => {
  try {
    const response = await api.post("/auth/login", userData);

    if (response.data.token) {
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));
    }

    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Login failed" };
  }
};

const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  // Clear any cached data
  sessionStorage.clear();
};

const getProfile = async () => {
  try {
    const response = await api.get("/auth/profile");
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Failed to fetch profile" };
  }
};

const updateProfile = async (userData) => {
  try {
    const response = await api.put("/auth/profile", userData);

    // Update stored user data
    if (response.data.user) {
      const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
      localStorage.setItem(
        "user",
        JSON.stringify({
          ...currentUser,
          ...response.data.user,
        })
      );
    }

    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Failed to update profile" };
  }
};

const changePassword = async (passwordData) => {
  try {
    const response = await api.put("/auth/change-password", passwordData);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Failed to change password" };
  }
};

// Check if user is authenticated
const isAuthenticated = () => {
  const token = localStorage.getItem("token");
  const user = localStorage.getItem("user");

  if (!token || !user) {
    return false;
  }

  // Optionally check token expiry (if you have JWT expiry)
  try {
    const userData = JSON.parse(user);
    return !!(userData && userData.id);
  } catch (error) {
    return false;
  }
};

// Get current user
const getCurrentUser = () => {
  try {
    const userStr = localStorage.getItem("user");
    return userStr ? JSON.parse(userStr) : null;
  } catch (error) {
    return null;
  }
};

export default {
  register,
  login,
  logout,
  getProfile,
  updateProfile,
  changePassword,
  isAuthenticated,
  getCurrentUser,
};
