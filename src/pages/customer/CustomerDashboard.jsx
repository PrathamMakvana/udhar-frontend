import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getMyCredits } from "../../features/credit/creditSlice";
import { Link } from "react-router-dom";
import {
  FaRupeeSign,
  FaReceipt,
  FaPlusCircle,
  FaHistory,
} from "react-icons/fa";
import { format } from "date-fns";

const CustomerDashboard = () => {
  const dispatch = useDispatch();
  const { credits, summary, isLoading } = useSelector((state) => state.credit);
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(getMyCredits());
  }, [dispatch]);

  const stats = [
    {
      title: "Total Due",
      value: `₹${(summary?.totalOutstanding || 0).toLocaleString()}`,
      icon: <FaRupeeSign className="h-6 w-6" />,
      color: "bg-red-100 text-red-600",
      bgColor: "bg-red-500",
    },
    {
      title: "Total Paid",
      value: `₹${(summary?.totalPaid || 0).toLocaleString()}`,
      icon: <FaReceipt className="h-6 w-6" />,
      color: "bg-green-100 text-green-600",
      bgColor: "bg-green-500",
    },
    {
      title: "Pending Items",
      value: summary?.pendingItems || 0,
      icon: <FaHistory className="h-6 w-6" />,
      color: "bg-yellow-100 text-yellow-600",
      bgColor: "bg-yellow-500",
    },
    {
      title: "Total Items",
      value: summary?.totalItems || 0,
      icon: <FaReceipt className="h-6 w-6" />,
      color: "bg-blue-100 text-blue-600",
      bgColor: "bg-blue-500",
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
            <h1 className="text-2xl font-bold">Hello, {user?.name}!</h1>
            <p className="text-primary-100 mt-2">
              Here's your credit summary with the shop
            </p>
          </div>
          <div className="hidden md:block">
            <FaReceipt className="h-16 w-16 opacity-80" />
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="dashboard-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">{stat.title}</p>
                <p className="text-2xl font-bold mt-2">{stat.value}</p>
              </div>
              <div className={`${stat.color} p-3 rounded-full`}>
                {stat.icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link
            to="/my-credits/new"
            className="p-4 bg-primary-50 rounded-lg border border-primary-200 hover:bg-primary-100 transition-colors flex items-center space-x-3"
          >
            <div className="p-2 bg-primary-100 rounded-lg">
              <FaPlusCircle className="h-6 w-6 text-primary-600" />
            </div>
            <div>
              <p className="font-medium text-primary-700">Add Credit Item</p>
              <p className="text-sm text-gray-500">
                Record a new credit purchase
              </p>
            </div>
          </Link>
          <Link
            to="/my-credits"
            className="p-4 bg-blue-50 rounded-lg border border-blue-200 hover:bg-blue-100 transition-colors flex items-center space-x-3"
          >
            <div className="p-2 bg-blue-100 rounded-lg">
              <FaHistory className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <p className="font-medium text-blue-700">View All Credits</p>
              <p className="text-sm text-gray-500">
                See your complete credit history
              </p>
            </div>
          </Link>
        </div>
      </div>

      {/* Recent Credits */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Recent Credit Items</h2>
          <Link
            to="/my-credits"
            className="text-primary-600 hover:text-primary-700 text-sm"
          >
            View All
          </Link>
        </div>
        <div className="space-y-4">
          {Object.entries(credits || {})
            .slice(0, 5)
            .map(([date, items]) => (
              <div key={date}>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-medium text-gray-700">
                    {format(new Date(date), "MMMM dd, yyyy")}
                  </h3>
                  <span className="text-sm text-gray-500">
                    Total: ₹
                    {items
                      .reduce((sum, item) => sum + item.total, 0)
                      .toLocaleString()}
                  </span>
                </div>
                <div className="space-y-2">
                  {items.slice(0, 3).map((item) => (
                    <div
                      key={item._id}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                    >
                      <div>
                        <p className="font-medium">{item.itemName}</p>
                        <p className="text-sm text-gray-500">
                          {item.quantity} × ₹{item.price} each
                          {item.description && ` • ${item.description}`}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">₹{item.total}</p>
                        <p
                          className={`text-xs ${
                            item.isPaid ? "text-green-600" : "text-red-600"
                          }`}
                        >
                          {item.isPaid ? "Paid" : "Pending"}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          {(!credits || Object.keys(credits).length === 0) && (
            <p className="text-center text-gray-500 py-4">
              No credit items yet
            </p>
          )}
        </div>
      </div>

      {/* Important Notes */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
        <h3 className="font-semibold text-yellow-800 mb-2">Important Notes</h3>
        <ul className="space-y-2 text-sm text-yellow-700">
          <li className="flex items-start">
            <span className="mr-2">•</span>
            <span>You can only add credit items for yourself</span>
          </li>
          <li className="flex items-start">
            <span className="mr-2">•</span>
            <span>You cannot edit or delete items added by the shopkeeper</span>
          </li>
          <li className="flex items-start">
            <span className="mr-2">•</span>
            <span>The total due amount is updated in real-time</span>
          </li>
          <li className="flex items-start">
            <span className="mr-2">•</span>
            <span>Contact the shopkeeper for any discrepancies</span>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default CustomerDashboard;
