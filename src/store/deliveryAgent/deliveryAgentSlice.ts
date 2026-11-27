// src/redux/slices/deliveryAgentsSlice.ts
import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import axiosInstance from "@/utils/axiosInstance";

interface DeliveryAgent {
  id: number;
  vehicle_name: string;
  vehicle_number: string;
  model_year: string;
  package_weight: string;
  status: string;
  createdAt: string;
}

interface DeliveryAgentsState {
  agents: DeliveryAgent[];
  totalCount: number;
  searchQuery: string;
  loading: boolean;
  error: string | null;
  sortField?: string;
  sortOrder?: "asc" | "desc";
}

const initialState: DeliveryAgentsState = {
  agents: [],
  totalCount: 0,
  searchQuery: "",
  loading: false,
  error: null,
  sortField: "createdAt",
  sortOrder: "desc",
};

// Fetch agents
export const fetchDeliveryAgents = createAsyncThunk(
  "deliveryAgents/fetchDeliveryAgents",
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
    const response = await axiosInstance.get("/admin/delivery-agent/list", {
      params: { start, limit, search, sortField, sortOrder },
    });
    return response.data.data;
  }
);

// Delete agent
export const deleteDeliveryAgent = createAsyncThunk(
  "deliveryAgents/deleteDeliveryAgent",
  async (id: number) => {
    await axiosInstance.delete(`/admin/delivery-agent/delete/${id}`);
    return id;
  }
);

// Change status
export const changeDeliveryAgentStatus = createAsyncThunk(
  "deliveryAgents/changeDeliveryAgentStatus",
  async ({ id, status }: { id: number; status: string }) => {
    await axiosInstance.post("/admin/delivery-agent/change-status", {
      id,
      status,
    });
    return { id, status };
  }
);

const deliveryAgentsSlice = createSlice({
  name: "deliveryAgents",
  initialState,
  reducers: {
    setDeliveryAgentsSearchQuery(state, action: PayloadAction<string>) {
      state.searchQuery = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDeliveryAgents.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchDeliveryAgents.fulfilled, (state, action) => {
        state.loading = false;
        state.agents = action.payload.agents;
        state.totalCount = action.payload.totalCount;
      })
      .addCase(fetchDeliveryAgents.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || "Failed to fetch agents";
      })
      .addCase(deleteDeliveryAgent.fulfilled, (state, action) => {
        state.agents = state.agents.filter(
          (agent) => agent.id !== action.payload
        );
        state.totalCount -= 1;
      })
      .addCase(changeDeliveryAgentStatus.fulfilled, (state, action) => {
        const agent = state.agents.find((a) => a.id === action.payload.id);
        if (agent) {
          agent.status = action.payload.status;
        }
      });
  },
});

export const { setDeliveryAgentsSearchQuery } = deliveryAgentsSlice.actions;
export default deliveryAgentsSlice.reducer;
