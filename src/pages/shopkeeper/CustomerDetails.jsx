import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import {
  FaArrowLeft,
  FaEdit,
  FaTrash,
  FaPlus,
  FaRupeeSign,
  FaCalendarAlt,
  FaReceipt,
  FaUser,
  FaPhone,
  FaCheck,
  FaTimes,
  FaPrint,
} from "react-icons/fa";
import { format } from "date-fns";
import {
  getCustomer,
  updateCustomer,
  deleteCustomer,
} from "../../features/customer/customerSlice";
import {
  getCustomerCredits,
  deleteCreditItem,
  markAsPaid,
} from "../../features/credit/creditSlice";

const CustomerDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { customer, isLoading: customerLoading } = useSelector(
    (state) => state.customer
  );

  // Fix 1: Properly handle the API response structure
  const creditsState = useSelector((state) => state.credit);
  // The API returns { success: true, credits: [...] } so we need to extract credits
  const credits = Array.isArray(creditsState?.creditsList)
    ? creditsState.creditsList
    : Array.isArray(creditsState?.data?.credits)
    ? creditsState.data.credits
    : [];

  const creditsLoading = creditsState?.isLoading || false;

  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [paidFilter, setPaidFilter] = useState("all");

  useEffect(() => {
    dispatch(getCustomer(id));
    dispatch(getCustomerCredits(id));
  }, [dispatch, id]);

  useEffect(() => {
    if (customer) {
      setEditForm({
        name: customer.name,
        mobile: customer.mobile || "",
        isActive: customer.isActive,
      });
    }
  }, [customer]);

  const handleUpdate = async () => {
    try {
      await dispatch(updateCustomer({ id, ...editForm })).unwrap();
      toast.success("Customer updated successfully");
      setIsEditing(false);
      dispatch(getCustomer(id));
    } catch (error) {
      toast.error(error.message || "Failed to update customer");
    }
  };

  const handleDelete = async () => {
    try {
      await dispatch(deleteCustomer(id)).unwrap();
      toast.success("Customer deactivated successfully");
      navigate("/customers");
    } catch (error) {
      toast.error(error.message || "Failed to delete customer");
    }
  };

  const handleMarkAsPaid = async (creditId, isPaid) => {
    try {
      await dispatch(markAsPaid({ id: creditId, isPaid })).unwrap();
      toast.success(`Credit marked as ${isPaid ? "paid" : "pending"}`);
      dispatch(getCustomerCredits(id));
    } catch (error) {
      toast.error(error.message || "Failed to update credit status");
    }
  };

  const handleDeleteCredit = async (creditId) => {
    if (!window.confirm("Are you sure you want to delete this credit item?"))
      return;

    try {
      await dispatch(deleteCreditItem(creditId)).unwrap();
      toast.success("Credit item deleted successfully");
      dispatch(getCustomerCredits(id));
    } catch (error) {
      toast.error(error.message || "Failed to delete credit item");
    }
  };

  // Safely filter credits
  const filteredCredits = credits.filter((credit) => {
    if (paidFilter === "all") return credit;
    if (paidFilter === "paid") return credit.isPaid;
    if (paidFilter === "pending") return !credit.isPaid;
    return true;
  });

  const totalOutstanding = credits
    .filter((c) => !c.isPaid)
    .reduce((sum, credit) => sum + (credit.total || 0), 0);

  const totalPaid = credits
    .filter((c) => c.isPaid)
    .reduce((sum, credit) => sum + (credit.total || 0), 0);

  // Fix 2: Add credit button navigation handler
  const handleAddCredit = (e) => {
    e.preventDefault();
    // e.stopPropagation();
    console.log("🚀`/ledger/customer/${id}`); --->", `/ledger/customer/${id}`);
    navigate(`/ledger/customer/${id}`);
  };

  if (customerLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="text-center py-12">
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          Customer not found
        </h3>
        <Link
          to="/customers"
          className="btn-primary inline-flex items-center space-x-2"
        >
          <FaArrowLeft />
          <span>Back to Customers</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link to="/customers" className="p-2 hover:bg-gray-100 rounded-lg">
            <FaArrowLeft />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Customer Details
            </h1>
            <p className="text-gray-600">
              View and manage customer information and credits
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => window.print()}
            className="btn-secondary flex items-center space-x-2"
          >
            <FaPrint />
            <span>Print</span>
          </button>
          {/* Fix 2: Use button with onClick instead of Link if there's routing conflict */}
          <button
            onClick={handleAddCredit}
            className="btn-primary flex items-center space-x-2"
          >
            <FaPlus />
            <span>Add Credit</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Customer Info Card */}
        <div className="lg:col-span-1">
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold">Customer Information</h2>
              <div className="flex items-center space-x-2">
                {isEditing ? (
                  <>
                    <button
                      onClick={() => setIsEditing(false)}
                      className="text-gray-600 hover:text-gray-800"
                    >
                      <FaTimes />
                    </button>
                    <button
                      onClick={handleUpdate}
                      className="text-green-600 hover:text-green-800"
                    >
                      <FaCheck />
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="text-primary-600 hover:text-primary-800"
                  >
                    <FaEdit />
                  </button>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">
                  Full Name
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={editForm.name}
                    onChange={(e) =>
                      setEditForm({ ...editForm, name: e.target.value })
                    }
                    className="input-field"
                  />
                ) : (
                  <p className="text-lg font-medium">{customer.name}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">
                  Username
                </label>
                <p className="text-gray-900">@{customer.username}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">
                  Mobile Number
                </label>
                {isEditing ? (
                  <input
                    type="tel"
                    value={editForm.mobile || ""}
                    onChange={(e) =>
                      setEditForm({ ...editForm, mobile: e.target.value })
                    }
                    className="input-field"
                    placeholder="10-digit mobile number"
                  />
                ) : (
                  <div className="flex items-center space-x-2">
                    <FaPhone className="text-gray-400" />
                    <span>{customer.mobile || "Not provided"}</span>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">
                  Status
                </label>
                {isEditing ? (
                  <select
                    value={editForm.isActive}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        isActive: e.target.value === "true",
                      })
                    }
                    className="input-field"
                  >
                    <option value="true">Active</option>
                    <option value="false">Inactive</option>
                  </select>
                ) : (
                  <span
                    className={`px-3 py-1 inline-flex text-sm leading-5 font-semibold rounded-full ${
                      customer.isActive
                        ? "bg-green-100 text-green-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {customer.isActive ? "Active" : "Inactive"}
                  </span>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">
                  Member Since
                </label>
                <div className="flex items-center space-x-2">
                  <FaCalendarAlt className="text-gray-400" />
                  <span>
                    {format(new Date(customer.createdAt), "MMMM dd, yyyy")}
                  </span>
                </div>
              </div>

              {!isEditing && (
                <button
                  onClick={() => setDeleteConfirm(true)}
                  disabled={!customer.isActive}
                  className="w-full mt-6 btn-primary bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <FaTrash className="mr-2" />
                  Deactivate Customer
                </button>
              )}
            </div>
          </div>

          {/* Quick Stats */}
          <div className="card mt-6">
            <h2 className="text-lg font-semibold mb-4">Quick Stats</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-red-100 rounded-lg">
                    <FaRupeeSign className="h-5 w-5 text-red-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Total Outstanding</p>
                    <p className="text-xl font-bold text-red-600">
                      ₹{totalOutstanding.toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <FaCheck className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Total Paid</p>
                    <p className="text-xl font-bold text-green-600">
                      ₹{totalPaid.toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <FaReceipt className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Total Items</p>
                    <p className="text-xl font-bold text-blue-600">
                      {credits.length}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Credits List */}
        <div className="lg:col-span-2">
          <div className="card">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <h2 className="text-lg font-semibold">Credit History</h2>

              <div className="flex items-center space-x-4">
                <select
                  value={paidFilter}
                  onChange={(e) => setPaidFilter(e.target.value)}
                  className="input-field"
                >
                  <option value="all">All Credits</option>
                  <option value="pending">Pending Only</option>
                  <option value="paid">Paid Only</option>
                </select>
              </div>
            </div>

            {creditsLoading ? (
              <div className="flex justify-center items-center h-48">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
              </div>
            ) : filteredCredits.length === 0 ? (
              <div className="text-center py-12">
                <FaReceipt className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {credits.length === 0
                    ? "No credit items found"
                    : "No items match the current filter"}
                </h3>
                <p className="text-gray-500 mb-6">
                  {paidFilter !== "all" && credits.length > 0
                    ? "Try changing the filter to see all credits"
                    : "Add the first credit item for this customer"}
                </p>
                {/* Fix 2: Also fix the add credit button in empty state */}
                <button
                  onClick={handleAddCredit}
                  className="btn-primary inline-flex items-center space-x-2"
                >
                  <FaPlus />
                  <span>Add Credit Item</span>
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead>
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Date
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Item
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Quantity
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Price
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Total
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Added By
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Status
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-xs text-gray-500 uppercase">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {filteredCredits.map((credit) => (
                      <tr key={credit._id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {format(new Date(credit.date), "dd/MM/yyyy")}
                          </div>
                        </td>
                        <td className="px-4 py-3">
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
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                          {credit.quantity}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                          ₹{credit.price}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="text-sm font-semibold text-gray-900">
                            ₹{credit.total}
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span
                            className={`px-2 py-1 text-xs rounded-full ${
                              credit.createdBy === "SHOPKEEPER"
                                ? "bg-blue-100 text-blue-800"
                                : "bg-green-100 text-green-800"
                            }`}
                          >
                            {credit.createdBy}
                          </span>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <button
                            onClick={() =>
                              handleMarkAsPaid(credit._id, !credit.isPaid)
                            }
                            className={`px-3 py-1 text-xs rounded-full ${
                              credit.isPaid
                                ? "bg-green-100 text-green-800 hover:bg-green-200"
                                : "bg-red-100 text-red-800 hover:bg-red-200"
                            }`}
                          >
                            {credit.isPaid ? "Paid" : "Pending"}
                          </button>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="flex items-center space-x-2">
                            <button
                              onClick={() => handleDeleteCredit(credit._id)}
                              className="text-red-600 hover:text-red-900 p-1 hover:bg-red-50 rounded"
                              title="Delete"
                            >
                              <FaTrash size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Summary */}
            {filteredCredits.length > 0 && (
              <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-sm text-gray-500">
                      Showing {filteredCredits.length} of {credits.length} items
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-gray-900">
                      Filtered Total: ₹
                      {filteredCredits
                        .reduce((sum, c) => sum + (c.total || 0), 0)
                        .toLocaleString()}
                    </p>
                    {paidFilter === "pending" && (
                      <p className="text-xs text-red-600">
                        All amounts are pending payment
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-lg max-w-md w-full p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Deactivate Customer
            </h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to deactivate {customer.name}? They will no
              longer be able to access their account, but all credit history
              will be preserved. This action can be reversed later.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setDeleteConfirm(false)}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="btn-primary bg-red-600 hover:bg-red-700"
              >
                Yes, Deactivate
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerDetails;
