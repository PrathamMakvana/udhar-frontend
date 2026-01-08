import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  FaSearch,
  FaFilter,
  FaCalendarAlt,
  FaPrint,
  FaDownload,
  FaEye,
  FaCheck,
  FaTimes,
  FaRupeeSign,
  FaUser,
  FaSort,
  FaPlus,
  FaReceipt,
} from "react-icons/fa";
import { format, subDays } from "date-fns";
import { getCustomerCredits } from "../../features/credit/creditSlice";
import { getCustomers } from "../../features/customer/customerSlice";

const Ledger = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { credits, isLoading } = useSelector((state) => state.credit);
  const { customers } = useSelector((state) => state.customer);

  const [selectedCustomer, setSelectedCustomer] = useState("all");
  const [dateRange, setDateRange] = useState({
    start: format(subDays(new Date(), 30), "yyyy-MM-dd"),
    end: format(new Date(), "yyyy-MM-dd"),
  });
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("date");
  const [sortOrder, setSortOrder] = useState("desc");

  const handleNavigate = (path) => {
    navigate(path);
  };

  useEffect(() => {
    dispatch(getCustomers());
  }, [dispatch]);

  useEffect(() => {
    if (selectedCustomer !== "all") {
      dispatch(getCustomerCredits(selectedCustomer));
    }
  }, [dispatch, selectedCustomer]);

  const allCredits = customers.flatMap((customer) =>
    (customer.credits || []).map((credit) => ({
      ...credit,
      customerName: customer.name,
      customerId: customer._id,
    }))
  );

  const filteredCredits = allCredits
    .filter((credit) => {
      // Customer filter
      if (
        selectedCustomer !== "all" &&
        credit.customerId !== selectedCustomer
      ) {
        return false;
      }

      // Date filter
      const creditDate = new Date(credit.date);
      const startDate = new Date(dateRange.start);
      const endDate = new Date(dateRange.end);

      if (creditDate < startDate || creditDate > endDate) {
        return false;
      }

      // Status filter
      if (statusFilter !== "all") {
        if (statusFilter === "paid" && !credit.isPaid) return false;
        if (statusFilter === "pending" && credit.isPaid) return false;
      }

      // Search filter
      if (searchTerm) {
        const searchLower = searchTerm.toLowerCase();
        return (
          credit.itemName.toLowerCase().includes(searchLower) ||
          credit.customerName.toLowerCase().includes(searchLower) ||
          (credit.description &&
            credit.description.toLowerCase().includes(searchLower))
        );
      }

      return true;
    })
    .sort((a, b) => {
      let aValue, bValue;

      switch (sortBy) {
        case "date":
          aValue = new Date(a.date);
          bValue = new Date(b.date);
          break;
        case "amount":
          aValue = a.total;
          bValue = b.total;
          break;
        case "customer":
          aValue = a.customerName.toLowerCase();
          bValue = b.customerName.toLowerCase();
          break;
        default:
          aValue = new Date(a.date);
          bValue = new Date(b.date);
      }

      if (sortOrder === "desc") {
        return aValue < bValue ? 1 : -1;
      } else {
        return aValue > bValue ? 1 : -1;
      }
    });

  const totals = {
    pending: filteredCredits
      .filter((c) => !c.isPaid)
      .reduce((sum, c) => sum + c.total, 0),
    paid: filteredCredits
      .filter((c) => c.isPaid)
      .reduce((sum, c) => sum + c.total, 0),
    total: filteredCredits.reduce((sum, c) => sum + c.total, 0),
  };

  const handlePrint = () => {
    const printWindow = window.open("", "_blank");
    printWindow.document.write(`
      <html>
        <head>
          <title>Ledger Report - ${format(new Date(), "dd/MM/yyyy")}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            h1 { color: #333; }
            table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f4f4f4; }
            .total { font-weight: bold; }
          </style>
        </head>
        <body>
          <h1>Ledger Report</h1>
          <p>Date: ${format(new Date(), "dd/MM/yyyy HH:mm")}</p>
          <p>Period: ${format(
            new Date(dateRange.start),
            "dd/MM/yyyy"
          )} to ${format(new Date(dateRange.end), "dd/MM/yyyy")}</p>
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Customer</th>
                <th>Item</th>
                <th>Qty</th>
                <th>Price</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${filteredCredits
                .map(
                  (credit) => `
                <tr>
                  <td>${format(new Date(credit.date), "dd/MM/yyyy")}</td>
                  <td>${credit.customerName}</td>
                  <td>${credit.itemName}</td>
                  <td>${credit.quantity}</td>
                  <td>₹${credit.price}</td>
                  <td>₹${credit.total}</td>
                  <td>${credit.isPaid ? "Paid" : "Pending"}</td>
                </tr>
              `
                )
                .join("")}
            </tbody>
          </table>
          <div class="total">
            <p>Total Pending: ₹${totals.pending.toLocaleString()}</p>
            <p>Total Paid: ₹${totals.paid.toLocaleString()}</p>
            <p>Grand Total: ₹${totals.total.toLocaleString()}</p>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  const handleExport = () => {
    const csvContent = [
      [
        "Date",
        "Customer",
        "Item",
        "Quantity",
        "Price",
        "Total",
        "Status",
        "Description",
      ],
      ...filteredCredits.map((credit) => [
        format(new Date(credit.date), "dd/MM/yyyy"),
        credit.customerName,
        credit.itemName,
        credit.quantity,
        credit.price,
        credit.total,
        credit.isPaid ? "Paid" : "Pending",
        credit.description || "",
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ledger-${format(new Date(), "yyyy-MM-dd")}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Ledger</h1>
          <p className="text-gray-600">View and manage all customer credits</p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={handlePrint}
            className="btn-secondary flex items-center space-x-2"
          >
            <FaPrint />
            <span>Print</span>
          </button>
          <button
            onClick={handleExport}
            className="btn-secondary flex items-center space-x-2"
          >
            <FaDownload />
            <span>Export</span>
          </button>
          <button
            onClick={() => handleNavigate("/ledger/new")}
            className="btn-primary flex items-center space-x-2"
          >
            <FaPlus />
            <span>Add Credit</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Customer Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Customer
            </label>
            <select
              value={selectedCustomer}
              onChange={(e) => setSelectedCustomer(e.target.value)}
              className="input-field"
            >
              <option value="all">All Customers</option>
              {customers.map((customer) => (
                <option key={customer._id} value={customer._id}>
                  {customer.name}
                </option>
              ))}
            </select>
          </div>

          {/* Date Range */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              From Date
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FaCalendarAlt className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="date"
                value={dateRange.start}
                onChange={(e) =>
                  setDateRange({ ...dateRange, start: e.target.value })
                }
                className="input-field pl-10"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              To Date
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FaCalendarAlt className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="date"
                value={dateRange.end}
                onChange={(e) =>
                  setDateRange({ ...dateRange, end: e.target.value })
                }
                className="input-field pl-10"
              />
            </div>
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Status
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-field"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="paid">Paid</option>
            </select>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Search */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Search
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FaSearch className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search by item name, customer, or description"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-10"
              />
            </div>
          </div>

          {/* Sort */}
          <div className="flex items-end space-x-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Sort By
              </label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="input-field"
              >
                <option value="date">Date</option>
                <option value="amount">Amount</option>
                <option value="customer">Customer</option>
              </select>
            </div>
            <button
              onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
              className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 mb-1"
              title={sortOrder === "asc" ? "Ascending" : "Descending"}
            >
              <FaSort
                className={
                  sortOrder === "asc" ? "text-gray-700" : "text-gray-400"
                }
              />
            </button>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-red-50 border border-red-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-red-600">Total Pending</p>
              <p className="text-2xl font-bold text-red-700">
                ₹{totals.pending.toLocaleString()}
              </p>
              <p className="text-sm text-red-500 mt-1">
                {filteredCredits.filter((c) => !c.isPaid).length} items
              </p>
            </div>
            <div className="p-3 bg-red-100 rounded-full">
              <FaRupeeSign className="h-8 w-8 text-red-600" />
            </div>
          </div>
        </div>

        <div className="bg-green-50 border border-green-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-green-600">Total Paid</p>
              <p className="text-2xl font-bold text-green-700">
                ₹{totals.paid.toLocaleString()}
              </p>
              <p className="text-sm text-green-500 mt-1">
                {filteredCredits.filter((c) => c.isPaid).length} items
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <FaCheck className="h-8 w-8 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-blue-600">Grand Total</p>
              <p className="text-2xl font-bold text-blue-700">
                ₹{totals.total.toLocaleString()}
              </p>
              <p className="text-sm text-blue-500 mt-1">
                {filteredCredits.length} items
              </p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <FaReceipt className="h-8 w-8 text-blue-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Ledger Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Customer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Item Details
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Quantity
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Price
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {isLoading ? (
                <tr>
                  <td colSpan="8" className="px-6 py-12 text-center">
                    <div className="flex justify-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                    </div>
                  </td>
                </tr>
              ) : filteredCredits.length === 0 ? (
                <tr>
                  <td colSpan="8" className="px-6 py-12 text-center">
                    <FaReceipt className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      No credit items found
                    </h3>
                    <p className="text-gray-500">
                      Try changing your filters or add new credit items
                    </p>
                  </td>
                </tr>
              ) : (
                filteredCredits.map((credit) => (
                  <tr key={credit._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {format(new Date(credit.date), "dd/MM/yyyy")}
                      </div>
                      <div className="text-xs text-gray-500">
                        {format(new Date(credit.createdAt), "hh:mm a")}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="h-8 w-8 flex-shrink-0 bg-primary-100 rounded-full flex items-center justify-center mr-3">
                          <FaUser className="h-4 w-4 text-primary-600" />
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {credit.customerName}
                          </div>
                          <div className="text-xs text-gray-500">
                            Added by: {credit.createdBy}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {credit.itemName}
                        </div>
                        {credit.description && (
                          <div className="text-sm text-gray-500">
                            {credit.description}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {credit.quantity}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      ₹{credit.price}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-semibold text-gray-900">
                        ₹{credit.total}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 py-1 text-xs rounded-full ${
                          credit.isPaid
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {credit.isPaid ? "Paid" : "Pending"}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        <Link
                          to={`/customers/${credit.customerId}`}
                          className="text-blue-600 hover:text-blue-900 p-1 hover:bg-blue-50 rounded"
                          title="View Customer"
                        >
                          <FaEye />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Summary Footer */}
        {filteredCredits.length > 0 && (
          <div className="border-t border-gray-200 bg-gray-50 px-6 py-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">
                  Showing {filteredCredits.length} items
                </p>
              </div>
              <div className="flex items-center space-x-6">
                <div className="text-right">
                  <p className="text-sm font-semibold text-red-600">
                    Pending: ₹{totals.pending.toLocaleString()}
                  </p>
                  <p className="text-sm font-semibold text-green-600">
                    Paid: ₹{totals.paid.toLocaleString()}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-gray-900">
                    Total: ₹{totals.total.toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Ledger;
