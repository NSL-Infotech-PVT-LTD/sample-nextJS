// src/redux/slices/deliverySendersSlice.ts
import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import axiosInstance from "@/utils/axiosInstance";

interface SenderUser {
  id: number;
  name: string;
  profileimage: string;
  address: string;
}

interface DeliverySender {
  id: number;
  pickup_from_address: string;
  deliver_to_address: string;
  package_weight: string;
  offer_fare_amount: string;
  status: string;
  created_at: string;
  sender?: SenderUser;
}

interface DeliverySendersState {
  senders: DeliverySender[];
  totalCount: number;
  searchQuery: string;
  loading: boolean;
  error: string | null;
  sortField?: string;
  sortOrder?: "asc" | "desc";
}

const initialState: DeliverySendersState = {
  senders: [],
  totalCount: 0,
  searchQuery: "",
  loading: false,
  error: null,
  sortField: "created_at",
  sortOrder: "desc",
};

// Fetch senders
export const fetchDeliverySenders = createAsyncThunk(
  "deliverySenders/fetchDeliverySenders",
  async ({
    page,
    limit,
    search,
    sortField,
    sortOrder,
  }: {
    page: number;
    limit: number;
    search: string;
    sortField?: string;
    sortOrder?: "asc" | "desc";
  }) => {
    const response = await axiosInstance.get("/admin/delivery-sender/list", {
      params: { page, limit, search, sortField, sortOrder },
    });
    return response.data.data; // ✅ backend already wraps in .data
  }
);


const deliverySendersSlice = createSlice({
  name: "deliverySenders",
  initialState,
  reducers: {
    setDeliverySendersSearchQuery(state, action: PayloadAction<string>) {
      state.searchQuery = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDeliverySenders.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchDeliverySenders.fulfilled, (state, action) => {
        state.loading = false;
        state.senders = action.payload.deliverySenders; // ✅ correct mapping
        state.totalCount = action.payload.pagination.totalItems; // ✅ correct mapping
      })
      .addCase(fetchDeliverySenders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || "Failed to fetch senders";
      });
  },
});

export const { setDeliverySendersSearchQuery } =
  deliverySendersSlice.actions;
export default deliverySendersSlice.reducer;
