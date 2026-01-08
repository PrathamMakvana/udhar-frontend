import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getDashboard } from "../../features/shopkeeper/shopkeeperSlice";
import {
  FaUsers,
  FaRupeeSign,
  FaReceipt,
  FaUserCircle,
  FaChartLine,
} from "react-icons/fa";
import { Link } from "react-router-dom";

const Dashboard = () => {
  const dispatch = useDispatch();
  const { dashboard, isLoading } = useSelector((state) => state.shopkeeper);
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(getDashboard());
  }, [dispatch]);

  const stats = [
    {
      title: "Total Customers",
      value: dashboard?.totalCustomers || 0,
      icon: <FaUsers className="h-8 w-8" />,
      color: "bg-blue-500",
      link: "/customers",
    },
    {
      title: "Total Outstanding",
      value: `₹${(dashboard?.totalOutstanding || 0).toLocaleString()}`,
      icon: <FaRupeeSign className="h-8 w-8" />,
      color: "bg-green-500",
      link: "/ledger",
    },
    {
      title: "Pending Transactions",
      value: dashboard?.pendingTransactions || 0,
      icon: <FaReceipt className="h-8 w-8" />,
      color: "bg-yellow-500",
      link: "/ledger?status=pending",
    },
    {
      title: "Total Transactions",
      value: dashboard?.totalTransactions || 0,
      icon: <FaChartLine className="h-8 w-8" />,
      color: "bg-purple-500",
      link: "/ledger",
    },
  ];

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-800 rounded-2xl p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Welcome back, {user?.name}!</h1>
            <p className="text-primary-100 mt-2">
              Here's what's happening with your shop today
            </p>
          </div>
          <div className="hidden md:block">
            <FaUserCircle className="h-16 w-16 opacity-80" />
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <Link
            key={index}
            to={stat.link}
            className="dashboard-card transform transition-transform hover:-translate-y-1"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">{stat.title}</p>
                <p className="text-2xl font-bold mt-2">{stat.value}</p>
              </div>
              <div className={`${stat.color} p-3 rounded-full text-white`}>
                {stat.icon}
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Recent Transactions</h2>
            <Link
              to="/ledger"
              className="text-primary-600 hover:text-primary-700 text-sm"
            >
              View All
            </Link>
          </div>
          <div className="space-y-4">
            {dashboard?.recentTransactions?.map((transaction) => (
              <div
                key={transaction._id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div>
                  <p className="font-medium">{transaction.itemName}</p>
                  <p className="text-sm text-gray-500">
                    {transaction.customerId?.name || "Customer"}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">₹{transaction.total}</p>
                  <p
                    className={`text-xs ${
                      transaction.isPaid ? "text-green-600" : "text-red-600"
                    }`}
                  >
                    {transaction.isPaid ? "Paid" : "Pending"}
                  </p>
                </div>
              </div>
            ))}
            {(!dashboard?.recentTransactions ||
              dashboard.recentTransactions.length === 0) && (
              <p className="text-center text-gray-500 py-4">
                No transactions yet
              </p>
            )}
          </div>
        </div>

        {/* Top Customers */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Top Customers</h2>
            <Link
              to="/customers"
              className="text-primary-600 hover:text-primary-700 text-sm"
            >
              View All
            </Link>
          </div>
          <div className="space-y-4">
            {dashboard?.topCustomers?.map((customer, index) => (
              <div
                key={customer.customerId}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                    <span className="font-semibold text-primary-600">
                      {index + 1}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium">{customer.customerName}</p>
                    <p className="text-sm text-gray-500">
                      {customer.customerMobile}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold">₹{customer.totalOutstanding}</p>
                  <p className="text-xs text-gray-500">
                    {customer.itemCount} items
                  </p>
                </div>
              </div>
            ))}
            {(!dashboard?.topCustomers ||
              dashboard.topCustomers.length === 0) && (
              <p className="text-center text-gray-500 py-4">No customers yet</p>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link
            to="/customers/new"
            className="p-4 bg-blue-50 rounded-lg border border-blue-200 hover:bg-blue-100 transition-colors text-center"
          >
            <FaUsers className="h-6 w-6 text-blue-600 mx-auto mb-2" />
            <span className="font-medium text-blue-700">Add Customer</span>
          </Link>
          <Link
            to="/ledger/new"
            className="p-4 bg-green-50 rounded-lg border border-green-200 hover:bg-green-100 transition-colors text-center"
          >
            <FaReceipt className="h-6 w-6 text-green-600 mx-auto mb-2" />
            <span className="font-medium text-green-700">Add Credit</span>
          </Link>
          <Link
            to="/customers"
            className="p-4 bg-purple-50 rounded-lg border border-purple-200 hover:bg-purple-100 transition-colors text-center"
          >
            <FaUserCircle className="h-6 w-6 text-purple-600 mx-auto mb-2" />
            <span className="font-medium text-purple-700">View Customers</span>
          </Link>
          <Link
            to="/ledger"
            className="p-4 bg-orange-50 rounded-lg border border-orange-200 hover:bg-orange-100 transition-colors text-center"
          >
            <FaChartLine className="h-6 w-6 text-orange-600 mx-auto mb-2" />
            <span className="font-medium text-orange-700">View Ledger</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
