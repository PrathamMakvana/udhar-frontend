import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import {
  FaSearch,
  FaFilter,
  FaCalendarAlt,
  FaPlus,
  FaReceipt,
  FaRupeeSign,
  FaSort,
} from "react-icons/fa";
import { format, subDays } from "date-fns";
import {
  getMyCredits,
  deleteCreditItem,
} from "../../features/credit/creditSlice";

const MyCredits = () => {
  const dispatch = useDispatch();
  const {
    credits: groupedCredits,
    summary,
    isLoading,
  } = useSelector((state) => state.credit);

  const [searchTerm, setSearchTerm] = useState("");
  const [dateRange, setDateRange] = useState({
    start: format(subDays(new Date(), 30), "yyyy-MM-dd"),
    end: format(new Date(), "yyyy-MM-dd"),
  });
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("desc");

  useEffect(() => {
    dispatch(getMyCredits());
  }, [dispatch]);

  // Flatten and filter credits
  const allCredits = Object.entries(groupedCredits || {}).flatMap(
    ([date, items]) => items.map((item) => ({ ...item, date: new Date(date) }))
  );

  const filteredCredits = allCredits
    .filter((credit) => {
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
          (credit.description &&
            credit.description.toLowerCase().includes(searchLower))
        );
      }

      return true;
    })
    .sort((a, b) => {
      const aDate = new Date(a.date);
      const bDate = new Date(b.date);

      if (sortOrder === "desc") {
        return bDate - aDate;
      } else {
        return aDate - bDate;
      }
    });

  // Group filtered credits by date
  const filteredGroupedCredits = filteredCredits.reduce((groups, credit) => {
    const dateStr = format(credit.date, "yyyy-MM-dd");
    if (!groups[dateStr]) {
      groups[dateStr] = [];
    }
    groups[dateStr].push(credit);
    return groups;
  }, {});

  const handleDelete = async (creditId) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this credit item? This action cannot be undone."
      )
    ) {
      return;
    }

    try {
      await dispatch(deleteCreditItem(creditId)).unwrap();
      toast.success("Credit item deleted successfully");
      dispatch(getMyCredits());
    } catch (error) {
      toast.error(error.message || "Failed to delete credit item");
    }
  };

  const filteredSummary = {
    totalOutstanding: filteredCredits
      .filter((c) => !c.isPaid)
      .reduce((sum, credit) => sum + credit.total, 0),
    totalPaid: filteredCredits
      .filter((c) => c.isPaid)
      .reduce((sum, credit) => sum + credit.total, 0),
    total: filteredCredits.reduce((sum, credit) => sum + credit.total, 0),
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Credits</h1>
          <p className="text-gray-600">View and manage your credit history</p>
        </div>
        <Link
          to="/my/credits/new"
          className="btn-primary flex items-center justify-center space-x-2"
        >
          <FaPlus />
          <span>Add Credit Item</span>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-red-600">Total Due</p>
              <p className="text-2xl font-bold text-red-700">
                ₹{filteredSummary.totalOutstanding.toLocaleString()}
              </p>
              <p className="text-sm text-red-500 mt-1">
                {filteredCredits.filter((c) => !c.isPaid).length} pending items
              </p>
            </div>
            <FaRupeeSign className="h-8 w-8 text-red-500" />
          </div>
        </div>

        <div className="bg-green-50 border border-green-200 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-green-600">Total Paid</p>
              <p className="text-2xl font-bold text-green-700">
                ₹{filteredSummary.totalPaid.toLocaleString()}
              </p>
              <p className="text-sm text-green-500 mt-1">
                {filteredCredits.filter((c) => c.isPaid).length} paid items
              </p>
            </div>
            <FaReceipt className="h-8 w-8 text-green-500" />
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-blue-600">Total Items</p>
              <p className="text-2xl font-bold text-blue-700">
                {filteredCredits.length}
              </p>
              <p className="text-sm text-blue-500 mt-1">
                Showing filtered items
              </p>
            </div>
            <FaReceipt className="h-8 w-8 text-blue-500" />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
              Search Items
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FaSearch className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search by item name or description"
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
                Sort Order
              </label>
              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="input-field"
              >
                <option value="desc">Newest First</option>
                <option value="asc">Oldest First</option>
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

      {/* Credits List */}
      <div className="space-y-6">
        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          </div>
        ) : Object.keys(filteredGroupedCredits).length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl shadow-sm">
            <FaReceipt className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No credit items found
            </h3>
            <p className="text-gray-500 mb-6">
              {searchTerm || statusFilter !== "all"
                ? "Try changing your filters"
                : "Start by adding your first credit item"}
            </p>
            <Link
              to="/my/credits/new"
              className="btn-primary inline-flex items-center space-x-2"
            >
              <FaPlus />
              <span>Add Your First Credit Item</span>
            </Link>
          </div>
        ) : (
          Object.entries(filteredGroupedCredits)
            .sort(([dateA], [dateB]) => {
              if (sortOrder === "desc") {
                return new Date(dateB) - new Date(dateA);
              } else {
                return new Date(dateA) - new Date(dateB);
              }
            })
            .map(([date, items]) => {
              const dayTotal = items.reduce((sum, item) => sum + item.total, 0);
              const dayPaid = items
                .filter((item) => item.isPaid)
                .reduce((sum, item) => sum + item.total, 0);
              const dayPending = items
                .filter((item) => !item.isPaid)
                .reduce((sum, item) => sum + item.total, 0);

              return (
                <div
                  key={date}
                  className="bg-white rounded-xl shadow-sm overflow-hidden"
                >
                  {/* Date Header */}
                  <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                          {format(new Date(date), "EEEE, MMMM dd, yyyy")}
                        </h3>
                        <p className="text-sm text-gray-500">
                          {items.length} item{items.length !== 1 ? "s" : ""}
                        </p>
                      </div>
                      <div className="mt-2 sm:mt-0">
                        <div className="flex items-center space-x-4 text-sm">
                          <span className="text-red-600 font-medium">
                            Pending: ₹{dayPending.toLocaleString()}
                          </span>
                          <span className="text-green-600 font-medium">
                            Paid: ₹{dayPaid.toLocaleString()}
                          </span>
                          <span className="font-bold text-gray-900">
                            Total: ₹{dayTotal.toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Items List */}
                  <div className="divide-y divide-gray-200">
                    {items.map((item) => (
                      <div
                        key={item._id}
                        className="px-6 py-4 hover:bg-gray-50"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-start justify-between">
                              <div>
                                <h4 className="font-medium text-gray-900">
                                  {item.itemName}
                                </h4>
                                {item.description && (
                                  <p className="text-sm text-gray-500 mt-1">
                                    {item.description}
                                  </p>
                                )}
                                <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                                  <span>
                                    {item.quantity} × ₹{item.price} each
                                  </span>
                                  <span>•</span>
                                  <span>Added by: {item.createdBy}</span>
                                  <span>•</span>
                                  <span
                                    className={`px-2 py-1 rounded-full ${
                                      item.isPaid
                                        ? "bg-green-100 text-green-800"
                                        : "bg-red-100 text-red-800"
                                    }`}
                                  >
                                    {item.isPaid ? "Paid" : "Pending"}
                                  </span>
                                </div>
                              </div>

                              <div className="mt-2 sm:mt-0 sm:ml-4 flex items-center space-x-4">
                                <span className="text-lg font-bold text-gray-900">
                                  ₹{item.total}
                                </span>

                                {/* Delete button only for customer-added items */}
                                {item.createdBy === "CUSTOMER" && (
                                  <button
                                    onClick={() => handleDelete(item._id)}
                                    className="text-red-600 hover:text-red-800 p-1 hover:bg-red-50 rounded"
                                    title="Delete"
                                  >
                                    <FaTrash size={14} />
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })
        )}
      </div>

      {/* Summary Footer */}
      {Object.keys(filteredGroupedCredits).length > 0 && (
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Summary</h3>
              <p className="text-sm text-gray-500">
                Showing {filteredCredits.length} item
                {filteredCredits.length !== 1 ? "s" : ""} from{" "}
                {Object.keys(filteredGroupedCredits).length} day
                {Object.keys(filteredGroupedCredits).length !== 1 ? "s" : ""}
              </p>
            </div>
            <div className="mt-4 sm:mt-0">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div className="text-center">
                  <p className="text-sm text-gray-500">Pending Amount</p>
                  <p className="text-xl font-bold text-red-600">
                    ₹{filteredSummary.totalOutstanding.toLocaleString()}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-500">Paid Amount</p>
                  <p className="text-xl font-bold text-green-600">
                    ₹{filteredSummary.totalPaid.toLocaleString()}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-500">Grand Total</p>
                  <p className="text-xl font-bold text-gray-900">
                    ₹{filteredSummary.total.toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Important Notes */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-yellow-800 mb-4">
          Important Notes
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium text-yellow-700 mb-2">
              Your Permissions
            </h4>
            <ul className="text-sm text-yellow-600 space-y-1">
              <li>✓ You can add credit items for yourself</li>
              <li>✓ You can delete items you added</li>
              <li>✓ You cannot edit items added by shopkeeper</li>
              <li>✓ You cannot delete shopkeeper-added items</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-yellow-700 mb-2">
              Payment Information
            </h4>
            <ul className="text-sm text-yellow-600 space-y-1">
              <li>• Pending items need to be paid to shopkeeper</li>
              <li>• Paid items are marked by shopkeeper</li>
              <li>• Contact shopkeeper for payment issues</li>
              <li>• Keep track of your total outstanding amount</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MyCredits;
