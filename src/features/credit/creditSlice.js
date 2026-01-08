import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import creditService from "../../services/creditService";

const initialState = {
  credits: {}, // Grouped by date for customer
  creditsList: [], // Flat list for shopkeeper
  summary: null,
  isLoading: false,
  isSuccess: false,
  isError: false,
  message: "",
};

// Get my credits (customer)
export const getMyCredits = createAsyncThunk(
  "credit/getMy",
  async (filters, thunkAPI) => {
    try {
      return await creditService.getMyCredits(filters);
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Get customer credits (shopkeeper)
export const getCustomerCredits = createAsyncThunk(
  "credit/getCustomer",
  async (customerId, thunkAPI) => {
    try {
      return await creditService.getCustomerCredits(customerId);
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Add credit item
export const addCreditItem = createAsyncThunk(
  "credit/add",
  async (creditData, thunkAPI) => {
    try {
      return await creditService.addCreditItem(creditData);
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Update credit item
export const updateCreditItem = createAsyncThunk(
  "credit/update",
  async ({ id, ...creditData }, thunkAPI) => {
    try {
      return await creditService.updateCreditItem(id, creditData);
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Delete credit item
export const deleteCreditItem = createAsyncThunk(
  "credit/delete",
  async (id, thunkAPI) => {
    try {
      return await creditService.deleteCreditItem(id);
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Mark as paid
export const markAsPaid = createAsyncThunk(
  "credit/markPaid",
  async ({ id, isPaid }, thunkAPI) => {
    try {
      return await creditService.markAsPaid(id, isPaid);
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      return thunkAPI.rejectWithValue(message);
    }
  }
);

const creditSlice = createSlice({
  name: "credit",
  initialState,
  reducers: {
    reset: (state) => {
      state.isLoading = false;
      state.isSuccess = false;
      state.isError = false;
      state.message = "";
    },
  },
  extraReducers: (builder) => {
    builder
      // Get my credits
      .addCase(getMyCredits.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getMyCredits.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.credits = action.payload.credits;
        state.summary = action.payload.summary;
      })
      .addCase(getMyCredits.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })

      // Get customer credits
      .addCase(getCustomerCredits.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getCustomerCredits.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.creditsList = action.payload.credits;
      })
      .addCase(getCustomerCredits.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })

      // Add credit item
      .addCase(addCreditItem.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(addCreditItem.fulfilled, (state) => {
        state.isLoading = false;
        state.isSuccess = true;
      })
      .addCase(addCreditItem.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })

      // Update credit item
      .addCase(updateCreditItem.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(updateCreditItem.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        // Update in credits list
        const index = state.creditsList.findIndex(
          (credit) => credit._id === action.payload.creditItem._id
        );
        if (index !== -1) {
          state.creditsList[index] = action.payload.creditItem;
        }
      })
      .addCase(updateCreditItem.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })

      // Delete credit item
      .addCase(deleteCreditItem.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(deleteCreditItem.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.creditsList = state.creditsList.filter(
          (credit) => credit._id !== action.meta.arg
        );
      })
      .addCase(deleteCreditItem.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })

      // Mark as paid
      .addCase(markAsPaid.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(markAsPaid.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        const index = state.creditsList.findIndex(
          (credit) => credit._id === action.payload.creditItem._id
        );
        if (index !== -1) {
          state.creditsList[index] = action.payload.creditItem;
        }
      })
      .addCase(markAsPaid.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      });
  },
});

export const { reset } = creditSlice.actions;
export default creditSlice.reducer;
