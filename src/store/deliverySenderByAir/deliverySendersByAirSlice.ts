import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import axiosInstance from "@/utils/axiosInstance";
import { supportsFlags } from "framer-motion";

interface SenderUser {
  id: number;
  name: string;
  profileimage?: string;
  email: string;
  phone_no?: string;
}

interface AssignedAgentFlightUser {
  id: number;
  name: string;
}

interface AssignedAgentFlight {
  id: number;
  user: AssignedAgentFlightUser;
}

interface DeliverySenderByAir {
  id: number;
  package_weight: string;
  offer_fare_amount: string;
  status: string;
  created_at: string;
  user?: SenderUser;
  assignedAgentFlight?: AssignedAgentFlight;
}

interface DeliverySendersByAirState {
  sendersByAir: DeliverySenderByAir[];
  totalCount: number;
  searchQuery: string;
  loading: boolean;
  error: string | null;
   sortField?: string;
  sortOrder?: "asc" | "desc";
}

const initialState: DeliverySendersByAirState = {
  sendersByAir: [],
  totalCount: 0,
  searchQuery: "",
  loading: false,
  error: null,
    sortField: 'created_at',
  sortOrder: 'desc',
};

// Fetch senders by air
export const fetchDeliverySendersByAir = createAsyncThunk(
  "deliverySendersByAir/fetchDeliverySendersByAir",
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
     sortOrder?: "asc" | "desc"
  }) => {
    const response = await axiosInstance.get("/admin/delivery-sender-by-air/list", {
      params: { page, limit, search, sortField, sortOrder },
    });
    return response.data.data; // ✅ returns { data: [], pagination: {} }
  }
);

const deliverySendersByAirSlice = createSlice({
  name: "deliverySendersByAir",
  initialState,
  reducers: {
    setDeliverySendersByAirSearchQuery(state, action: PayloadAction<string>) {
      state.searchQuery = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDeliverySendersByAir.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchDeliverySendersByAir.fulfilled, (state, action) => {
        state.loading = false;
        state.sendersByAir = action.payload.data; // from backend
        state.totalCount = action.payload.pagination.totalItems; // total items
      })
      .addCase(fetchDeliverySendersByAir.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || "Failed to fetch senders by air";
      });
  },
});

export const { setDeliverySendersByAirSearchQuery } =
  deliverySendersByAirSlice.actions;
export default deliverySendersByAirSlice.reducer;
