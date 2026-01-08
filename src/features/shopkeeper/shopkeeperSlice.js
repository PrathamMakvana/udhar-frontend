import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import shopkeeperService from "../../services/shopkeeperService";

const initialState = {
  dashboard: null,
  statistics: null,
  isLoading: false,
  isSuccess: false,
  isError: false,
  message: "",
};

// Get dashboard
export const getDashboard = createAsyncThunk(
  "shopkeeper/dashboard",
  async (_, thunkAPI) => {
    try {
      return await shopkeeperService.getDashboard();
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Get statistics
export const getStatistics = createAsyncThunk(
  "shopkeeper/statistics",
  async (_, thunkAPI) => {
    try {
      return await shopkeeperService.getStatistics();
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      return thunkAPI.rejectWithValue(message);
    }
  }
);

const shopkeeperSlice = createSlice({
  name: "shopkeeper",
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
      // Get dashboard
      .addCase(getDashboard.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getDashboard.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.dashboard = action.payload.dashboard;
      })
      .addCase(getDashboard.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })

      // Get statistics
      .addCase(getStatistics.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getStatistics.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.statistics = action.payload.statistics;
      })
      .addCase(getStatistics.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      });
  },
});

export const { reset } = shopkeeperSlice.actions;
export default shopkeeperSlice.reducer;
