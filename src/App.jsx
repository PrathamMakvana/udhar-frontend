import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";

// Auth Pages
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

// Shopkeeper Pages
import Dashboard from "./pages/shopkeeper/Dashboard";
import Customers from "./pages/shopkeeper/Customers";
import CustomerDetails from "./pages/shopkeeper/CustomerDetails";
import Ledger from "./pages/shopkeeper/Ledger";
import AddCustomer from "./pages/shopkeeper/AddCustomer";
import AddCredit from "./pages/shopkeeper/AddCredit";

// Customer Pages
import CustomerDashboard from "./pages/customer/CustomerDashboard";
import MyCredits from "./pages/customer/MyCredits";
import AddMyCredit from "./pages/customer/AddMyCredit";

function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Shopkeeper Routes - ALL under root "/" */}
      <Route
        element={
          <ProtectedRoute allowedRoles={["SHOPKEEPER"]}>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/customers" element={<Customers />} />
        <Route path="/customers/new" element={<AddCustomer />} />
        <Route path="/customers/:id" element={<CustomerDetails />} />
        <Route path="/customers/:id/edit" element={<AddCustomer />} />
        <Route path="/ledger" element={<Ledger />} />
        <Route path="/ledger/new" element={<AddCredit />} />
        <Route path="/ledger/customer/:customerId" element={<AddCredit />} />
      </Route>

      {/* Customer Routes - ALL under "/my" */}
      <Route
        element={
          <ProtectedRoute allowedRoles={["CUSTOMER"]}>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="/my" element={<Navigate to="/my/dashboard" replace />} />
        <Route path="/my/dashboard" element={<CustomerDashboard />} />
        <Route path="/my/credits" element={<MyCredits />} />
        <Route path="/my/credits/new" element={<AddMyCredit />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;
