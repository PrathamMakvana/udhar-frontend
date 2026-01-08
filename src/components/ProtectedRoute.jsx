import React from "react";
import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";

const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { user } = useSelector((state) => state.auth);

  console.log("=== ProtectedRoute Debug ===");
  console.log("User:", user);
  console.log("User Role:", user?.role);
  console.log("Allowed Roles:", allowedRoles);
  console.log("========================");

  if (!user) {
    console.log("❌ No user - redirecting to login");
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    console.log("❌ Role mismatch - redirecting");
    // Redirect based on role
    if (user.role === "SHOPKEEPER") {
      return <Navigate to="/dashboard" replace />;
    } else {
      return <Navigate to="/my/dashboard" replace />;
    }
  }

  console.log("✅ Access granted");
  return children;
};

export default ProtectedRoute;
