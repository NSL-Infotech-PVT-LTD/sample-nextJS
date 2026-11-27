// src/store/deliveryAgentByAir/deliveryAgentByAirSlice.ts
import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import axiosInstance from "@/utils/axiosInstance";

interface AirUser {
  id: number;
  name: string | null;
  email: string | null;
  phone_no: string | null;
}

interface MultipleFlight {
  id: number;
  departure_from: string;
  departure_date: string;
  departure_time: string;
  arrival_at: string;
  arrival_date: string;
  arrival_time: string;
  airline_name: string;
  flight_number: string;
  booking_reference: string;
  status: string;
}

interface FlightTicket {
  id: number;
  image: string;
  public_id: string;
  status: string;
}

export interface DeliveryAgentByAir {
  id: number;
  user_id: number;
  departure_from: string;
  departure_date: string;
  departure_time: string;
  arrival_at: string;
  arrival_date: string;
  arrival_time: string;
  passport_number: string | null;
  passport_image_front: string | null;
  passport_image_back: string | null;
  status: string;
  created_at: string;
  updated_at: string;
  user: AirUser;
  multipleFlights?: MultipleFlight[];
  flightTickets?: FlightTicket[];
}

interface DeliveryAgentsByAirState {
  agents: DeliveryAgentByAir[];
  totalCount: number;
  searchQuery: string;
  loading: boolean;
  error: string | null;
  sortField?: string;
  sortOrder?: "asc" | "desc";
}

const initialState: DeliveryAgentsByAirState = {
  agents: [],
  totalCount: 0,
  searchQuery: "",
  loading: false,
  error: null,
  sortField: 'created_at',
  sortOrder: 'desc',
};

// Fetch agents (by air) - normalized return
export const fetchDeliveryAgentsByAir = createAsyncThunk(
  "deliveryAgentsByAir/fetchDeliveryAgentsByAir",
  async ({
    start,
    limit,
    search,
    sortField,
    sortOrder,
  }: {
    start: number;
    limit: number;
    search: string;
    sortField?: string;
    sortOrder?: "asc" | "desc";
  }) => {
    const res = await axiosInstance.get("/admin/delivery-agent-by-air/list", {
      params: { start, limit, search,sortField, sortOrder }, // offset model; switch to { page, limit } if API requires
    });

    const d = res.data?.data ?? {};
    // Current API: { data: { agents: [...], totalCount: number } }
    // Keep pagination fields optional for future compatibility
    const pagination = d.pagination ?? undefined;

    // Guard values
    const agents = Array.isArray(d.agents) ? d.agents : [];
    const totalCount =
      typeof d.totalCount === "number"
        ? d.totalCount
        : typeof pagination?.total === "number"
        ? pagination.total
        : 0;

    // Optional meta (not used by reducers, but handy for debugging/future)
    const page = typeof pagination?.page === "number" ? pagination.page : 1;
    const pageLimit =
      typeof pagination?.limit === "number" ? pagination.limit : limit;
    const totalPages =
      typeof pagination?.totalPages === "number"
        ? pagination.totalPages
        : Math.ceil(
            (totalCount ?? 0) /
              ((pageLimit ?? limit) || 1) // parentheses to avoid TS5076 when mixing ?? and ||
          );

    return { agents, totalCount, page, limit: pageLimit, totalPages };
  }
);

// Delete agent (by air)
export const deleteDeliveryAgentByAir = createAsyncThunk(
  "deliveryAgentsByAir/deleteDeliveryAgentByAir",
  async (id: number) => {
    await axiosInstance.delete(`/admin/delivery-agent-by-air/delete/${id}`);
    return id;
  }
);

const deliveryAgentsByAirSlice = createSlice({
  name: "deliveryAgentsByAir",
  initialState,
  reducers: {
    setDeliveryAgentsByAirSearchQuery(state, action: PayloadAction<string>) {
      state.searchQuery = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDeliveryAgentsByAir.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDeliveryAgentsByAir.fulfilled, (state, action) => {
        state.loading = false;
        state.agents = action.payload.agents;
        state.totalCount = action.payload.totalCount;
      })
      .addCase(fetchDeliveryAgentsByAir.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || "Failed to fetch agents";
      })
      .addCase(deleteDeliveryAgentByAir.fulfilled, (state, action) => {
        state.agents = state.agents.filter((a) => a.id !== action.payload);
        state.totalCount = Math.max(0, state.totalCount - 1);
      });
  },
});

export const { setDeliveryAgentsByAirSearchQuery } =
  deliveryAgentsByAirSlice.actions;
export default deliveryAgentsByAirSlice.reducer;
