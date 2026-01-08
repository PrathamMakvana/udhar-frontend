import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import {
  FaArrowLeft,
  FaBox,
  FaCalculator,
  FaCalendarAlt,
  FaRupeeSign,
  FaInfoCircle,
} from "react-icons/fa";
import { addCreditItem } from "../../features/credit/creditSlice";

const AddMyCredit = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { user } = useSelector((state) => state.auth);
  const { isLoading, isSuccess } = useSelector((state) => state.credit);

  const [formData, setFormData] = useState({
    itemName: "",
    quantity: 1,
    price: "",
    description: "",
    date: new Date().toISOString().split("T")[0],
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isSuccess) {
      toast.success("Credit item added successfully!");
      navigate("/my/credits");
    }
  }, [isSuccess, navigate]);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.itemName.trim()) {
      newErrors.itemName = "Item name is required";
    }

    if (!formData.quantity || formData.quantity < 1) {
      newErrors.quantity = "Quantity must be at least 1";
    }

    if (!formData.price || parseFloat(formData.price) <= 0) {
      newErrors.price = "Price must be greater than 0";
    }

    if (!formData.date) {
      newErrors.date = "Date is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    // For quantity and price, ensure they're numbers
    if (name === "quantity" || name === "price") {
      const numValue = value === "" ? "" : Math.max(0, parseFloat(value) || 0);
      setFormData((prev) => ({
        ...prev,
        [name]: numValue,
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    // For customer, customerId is their own ID
    const creditData = {
      ...formData,
      customerId: user._id, // Customer adding for themselves
      quantity: parseFloat(formData.quantity),
      price: parseFloat(formData.price),
    };

    dispatch(addCreditItem(creditData));
  };

  const calculateTotal = () => {
    const quantity = parseFloat(formData.quantity) || 0;
    const price = parseFloat(formData.price) || 0;
    return (quantity * price).toFixed(2);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <Link
          to="/my/credits"
          className="inline-flex items-center text-primary-600 hover:text-primary-700"
        >
          <FaArrowLeft className="mr-2" />
          Back to My Credits
        </Link>
        <h1 className="text-2xl font-bold text-gray-900 mt-2">
          Add Credit Item
        </h1>
        <p className="text-gray-600">
          Record a new credit purchase for yourself
        </p>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Customer Info (Read-only) */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center space-x-3">
              <FaInfoCircle className="h-5 w-5 text-blue-500" />
              <div>
                <p className="text-sm font-medium text-blue-700">
                  Adding credit for: {user?.name}
                </p>
                <p className="text-sm text-blue-600">
                  This item will be added to your credit history and will be
                  visible to the shopkeeper.
                </p>
              </div>
            </div>
          </div>

          {/* Item Details */}
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Item Details
            </h2>

            <div className="space-y-4">
              <div>
                <label
                  htmlFor="itemName"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Item Name *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FaBox className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    id="itemName"
                    name="itemName"
                    type="text"
                    value={formData.itemName}
                    onChange={handleChange}
                    className={`input-field pl-10 ${
                      errors.itemName
                        ? "border-red-300 focus:border-red-500 focus:ring-red-500"
                        : ""
                    }`}
                    placeholder="e.g., Sugar, Rice, Oil, etc."
                  />
                </div>
                {errors.itemName && (
                  <p className="mt-1 text-sm text-red-600">{errors.itemName}</p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label
                    htmlFor="quantity"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Quantity *
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <FaCalculator className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      id="quantity"
                      name="quantity"
                      type="number"
                      min="1"
                      step="0.1"
                      value={formData.quantity}
                      onChange={handleChange}
                      className={`input-field pl-10 ${
                        errors.quantity
                          ? "border-red-300 focus:border-red-500 focus:ring-red-500"
                          : ""
                      }`}
                      placeholder="e.g., 2"
                    />
                  </div>
                  {errors.quantity && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.quantity}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="price"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Price per Unit (₹) *
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <FaRupeeSign className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      id="price"
                      name="price"
                      type="number"
                      min="0"
                      step="0.01"
                      value={formData.price}
                      onChange={handleChange}
                      className={`input-field pl-10 ${
                        errors.price
                          ? "border-red-300 focus:border-red-500 focus:ring-red-500"
                          : ""
                      }`}
                      placeholder="e.g., 50.00"
                    />
                  </div>
                  {errors.price && (
                    <p className="mt-1 text-sm text-red-600">{errors.price}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Total Amount (₹)
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <FaCalculator className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      value={`₹${calculateTotal()}`}
                      readOnly
                      className="input-field pl-10 bg-gray-50"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label
                  htmlFor="description"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Description (Optional)
                </label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows="3"
                  className="input-field"
                  placeholder="Additional details about the item (e.g., brand, quality, special requirements)"
                />
              </div>

              <div>
                <label
                  htmlFor="date"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Date of Purchase *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FaCalendarAlt className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    id="date"
                    name="date"
                    type="date"
                    value={formData.date}
                    onChange={handleChange}
                    className={`input-field pl-10 ${
                      errors.date
                        ? "border-red-300 focus:border-red-500 focus:ring-red-500"
                        : ""
                    }`}
                    max={new Date().toISOString().split("T")[0]}
                  />
                </div>
                {errors.date && (
                  <p className="mt-1 text-sm text-red-600">{errors.date}</p>
                )}
                <p className="mt-1 text-sm text-gray-500">
                  Select the date when you made the purchase
                </p>
              </div>
            </div>
          </div>

          {/* Preview */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">
              Preview
            </h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-gray-500">Customer</p>
                <p className="font-medium">{user?.name}</p>
              </div>
              <div>
                <p className="text-gray-500">Item</p>
                <p className="font-medium">
                  {formData.itemName || "Not entered"}
                </p>
              </div>
              <div>
                <p className="text-gray-500">Quantity</p>
                <p className="font-medium">{formData.quantity}</p>
              </div>
              <div>
                <p className="text-gray-500">Price</p>
                <p className="font-medium">₹{formData.price || "0.00"}</p>
              </div>
              <div>
                <p className="text-gray-500">Total</p>
                <p className="font-medium text-lg">₹{calculateTotal()}</p>
              </div>
              <div>
                <p className="text-gray-500">Date</p>
                <p className="font-medium">
                  {formData.date
                    ? new Date(formData.date).toLocaleDateString()
                    : "Not selected"}
                </p>
              </div>
            </div>
          </div>

          {/* Important Notes */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <h3 className="text-sm font-semibold text-yellow-800 mb-2">
              Important Notes
            </h3>
            <ul className="text-sm text-yellow-700 space-y-1">
              <li>• This credit item will be added to your account</li>
              <li>• The shopkeeper can see and verify this item</li>
              <li>• You can only delete items you added yourself</li>
              <li>• Shopkeeper-added items cannot be modified by you</li>
              <li>• Ensure all details are accurate before submitting</li>
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end space-x-4 pt-6 border-t border-gray-200">
            <Link to="/my/credits" className="btn-secondary">
              Cancel
            </Link>
            <button type="submit" disabled={isLoading} className="btn-primary">
              {isLoading ? (
                <span className="flex items-center">
                  <svg
                    className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Adding...
                </span>
              ) : (
                "Add Credit Item"
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Quick Tips */}
      <div className="card mt-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Quick Tips for Accurate Recording
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-blue-50 p-4 rounded-lg">
            <h4 className="font-medium text-blue-700 mb-2">Best Practices</h4>
            <ul className="text-sm text-blue-600 space-y-1">
              <li>• Add items immediately after purchase</li>
              <li>• Include exact quantity and price</li>
              <li>• Add descriptions for clarity</li>
              <li>• Verify dates are correct</li>
            </ul>
          </div>
          <div className="bg-green-50 p-4 rounded-lg">
            <h4 className="font-medium text-green-700 mb-2">Remember</h4>
            <ul className="text-sm text-green-600 space-y-1">
              <li>• Shopkeeper can verify your entries</li>
              <li>• Keep your total outstanding updated</li>
              <li>• Contact shopkeeper for discrepancies</li>
              <li>• Regular updates help avoid errors</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddMyCredit;
