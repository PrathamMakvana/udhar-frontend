import React from "react";
import { Link } from "react-router-dom";
import { FaHome, FaSearch, FaExclamationTriangle } from "react-icons/fa";

const Error404 = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 flex flex-col items-center justify-center p-4">
      <div className="max-w-lg w-full text-center">
        <div className="mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-white rounded-full shadow-lg mb-6">
            <FaExclamationTriangle className="h-10 w-10 text-primary-600" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-3">404</h1>
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">
            Page Not Found
          </h2>
          <p className="text-gray-600 mb-8">
            The page you are looking for doesn't exist or has been moved.
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Here are some helpful links instead:
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Link
              to="/dashboard"
              className="p-4 bg-primary-50 rounded-xl border border-primary-200 hover:bg-primary-100 transition-colors flex items-center space-x-3"
            >
              <div className="p-2 bg-primary-100 rounded-lg">
                <FaHome className="h-5 w-5 text-primary-600" />
              </div>
              <div className="text-left">
                <p className="font-medium text-primary-700">Dashboard</p>
                <p className="text-sm text-primary-600">Go to main dashboard</p>
              </div>
            </Link>

            <Link
              to="/customers"
              className="p-4 bg-blue-50 rounded-xl border border-blue-200 hover:bg-blue-100 transition-colors flex items-center space-x-3"
            >
              <div className="p-2 bg-blue-100 rounded-lg">
                <FaSearch className="h-5 w-5 text-blue-600" />
              </div>
              <div className="text-left">
                <p className="font-medium text-blue-700">Customers</p>
                <p className="text-sm text-blue-600">Manage your customers</p>
              </div>
            </Link>

            <Link
              to="/ledger"
              className="p-4 bg-green-50 rounded-xl border border-green-200 hover:bg-green-100 transition-colors flex items-center space-x-3"
            >
              <div className="p-2 bg-green-100 rounded-lg">
                <FaHome className="h-5 w-5 text-green-600" />
              </div>
              <div className="text-left">
                <p className="font-medium text-green-700">Ledger</p>
                <p className="text-sm text-green-600">View all credits</p>
              </div>
            </Link>

            <Link
              to="/login"
              className="p-4 bg-purple-50 rounded-xl border border-purple-200 hover:bg-purple-100 transition-colors flex items-center space-x-3"
            >
              <div className="p-2 bg-purple-100 rounded-lg">
                <FaHome className="h-5 w-5 text-purple-600" />
              </div>
              <div className="text-left">
                <p className="font-medium text-purple-700">Login</p>
                <p className="text-sm text-purple-600">Access your account</p>
              </div>
            </Link>
          </div>
        </div>

        <div className="space-y-4">
          <Link
            to="/"
            className="inline-flex items-center justify-center px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium"
          >
            <FaHome className="mr-2" />
            Back to Home
          </Link>

          <div className="text-sm text-gray-500">
            <p>
              If you believe this is an error, please{" "}
              <a
                href="mailto:support@udhartracker.com"
                className="text-primary-600 hover:text-primary-700"
              >
                contact support
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Error404;
