import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/authSlice";
import customerReducer from "../features/customer/customerSlice";
import creditReducer from "../features/credit/creditSlice";
import shopkeeperReducer from "../features/shopkeeper/shopkeeperSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    customer: customerReducer,
    credit: creditReducer,
    shopkeeper: shopkeeperReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});
