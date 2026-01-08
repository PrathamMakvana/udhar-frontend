import React from "react";
import { Outlet, Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../features/auth/authSlice";
import {
  FaHome,
  FaUsers,
  FaReceipt,
  FaUserCircle,
  FaSignOutAlt,
  FaBars,
  FaTimes,
} from "react-icons/fa";
import { useState } from "react";

const Layout = ({ children }) => {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  const isShopkeeper = user?.role === "SHOPKEEPER";
  const isCustomer = user?.role === "CUSTOMER";

  const shopkeeperNavItems = [
    { path: "/dashboard", label: "Dashboard", icon: <FaHome /> },
    { path: "/customers", label: "Customers", icon: <FaUsers /> },
    { path: "/ledger", label: "Ledger", icon: <FaReceipt /> },
  ];

  const customerNavItems = [
    { path: "/my-dashboard", label: "Dashboard", icon: <FaHome /> },
    { path: "/my-credits", label: "My Credits", icon: <FaReceipt /> },
  ];

  const navItems = isShopkeeper ? shopkeeperNavItems : customerNavItems;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile header */}
      <header className="lg:hidden bg-white shadow-sm sticky top-0 z-50">
        <div className="px-4 py-3 flex items-center justify-between">
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 rounded-lg hover:bg-gray-100"
          >
            {isSidebarOpen ? <FaTimes size={20} /> : <FaBars size={20} />}
          </button>
          <h1 className="text-xl font-bold text-primary-600">Udhar Tracker</h1>
          <div className="w-10"></div> {/* Spacer */}
        </div>
      </header>

      <div className="flex">
        {/* Sidebar for desktop */}
        <aside className="hidden lg:flex flex-col w-64 bg-white shadow-lg min-h-screen fixed">
          <div className="p-6 border-b">
            <h1 className="text-2xl font-bold text-primary-600">
              Udhar Tracker
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              {isShopkeeper ? "Shopkeeper Panel" : "Customer Panel"}
            </p>
          </div>

          <nav className="flex-1 p-4">
            <ul className="space-y-2">
              {navItems.map((item) => (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className="flex items-center space-x-3 px-4 py-3 rounded-lg hover:bg-primary-50 text-gray-700 hover:text-primary-600 transition-colors"
                  >
                    <span className="text-lg">{item.icon}</span>
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="p-4 border-t">
            <div className="flex items-center space-x-3 px-4 py-3">
              <FaUserCircle size={24} className="text-gray-400" />
              <div className="flex-1">
                <p className="font-medium">{user?.name}</p>
                <p className="text-sm text-gray-500">{user?.role}</p>
              </div>
              <button
                onClick={handleLogout}
                className="p-2 hover:bg-gray-100 rounded-lg"
                title="Logout"
              >
                <FaSignOutAlt className="text-gray-500" />
              </button>
            </div>
          </div>
        </aside>

        {/* Mobile sidebar overlay */}
        {isSidebarOpen && (
          <div
            className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
            onClick={() => setIsSidebarOpen(false)}
          >
            <div
              className="absolute left-0 top-0 h-full w-64 bg-white shadow-lg"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 border-b">
                <h1 className="text-2xl font-bold text-primary-600">
                  Udhar Tracker
                </h1>
                <p className="text-sm text-gray-500 mt-1">
                  {isShopkeeper ? "Shopkeeper Panel" : "Customer Panel"}
                </p>
              </div>

              <nav className="p-4">
                <ul className="space-y-2">
                  {navItems.map((item) => (
                    <li key={item.path}>
                      <Link
                        to={item.path}
                        onClick={() => setIsSidebarOpen(false)}
                        className="flex items-center space-x-3 px-4 py-3 rounded-lg hover:bg-primary-50 text-gray-700 hover:text-primary-600 transition-colors"
                      >
                        <span className="text-lg">{item.icon}</span>
                        <span>{item.label}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>

              <div className="p-4 border-t">
                <div className="flex items-center space-x-3 px-4 py-3">
                  <FaUserCircle size={24} className="text-gray-400" />
                  <div className="flex-1">
                    <p className="font-medium">{user?.name}</p>
                    <p className="text-sm text-gray-500">{user?.role}</p>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="p-2 hover:bg-gray-100 rounded-lg"
                    title="Logout"
                  >
                    <FaSignOutAlt className="text-gray-500" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Main content */}
        <main className="flex-1 lg:ml-64">
          <div className="p-4 md:p-6">{children || <Outlet />}</div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
