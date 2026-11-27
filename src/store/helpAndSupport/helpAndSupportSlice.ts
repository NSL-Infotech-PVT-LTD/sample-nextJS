import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import axiosInstance from "@/utils/axiosInstance";

interface User {
  id: number;
  name: string;
  email: string;
  phone_no: string | null;
}

export interface Ticket {
  id: number;
  user_id: number;
  title: string;
  description: string;
  status: "pending" | "resolved" | "rejected" | "in_progress";
  createdAt: string;
  updatedAt: string;
  user: User;
}

interface Pagination {
  totalItems: number;
  itemsPerPage: number;
  currentPage: number;
  totalPages: number;
}

interface HelpAndSupportState {
  tickets: Ticket[];
  totalCount: number;
  loading: boolean;
  error: string | null;
  currentPage: number;
  searchQuery: string;
  sortField?: string;
  sortOrder?: "asc" | "desc";
}

const initialState: HelpAndSupportState = {
  tickets: [],
  totalCount: 0,
  loading: false,
  error: null,
  currentPage: 1,
  searchQuery: "",
  sortField: "createdAt",
  sortOrder: "desc",
};

// Fetch tickets
export const fetchTickets = createAsyncThunk(
  "helpAndSupport/fetchTickets",
  async (
    params: { page: number; limit: number; searchQuery?: string; sortField?: string; sortOrder?: "asc" | "desc" },
    { rejectWithValue }
  ) => {
    try {
      const res = await axiosInstance.get("/admin/help-and-support/list", {
        params: {
          page: params.page,
          limit: params.limit,
          search: params.searchQuery || "",
          sortField: params.sortField || "createdAt",
          sortOrder: params.sortOrder || "desc",
        },
      });

      const { tickets, pagination } = res.data.data;

      return {
        tickets,
        totalCount: pagination.totalItems,
        currentPage: pagination.currentPage,
        searchQuery: params.searchQuery || "",
        sortField: params.sortField || "createdAt",
        sortOrder: params.sortOrder || "desc",
      };
    } catch (error) {
      return rejectWithValue("Failed to fetch tickets");
    }
  }
);

// Change ticket status
export const changeTicketStatus = createAsyncThunk(
  "helpAndSupport/changeTicketStatus",
  async (params: { id: number; status: Ticket["status"] }, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.post("/admin/help-and-support/change-status", params);
      return res.data.data.ticket as Ticket;
    } catch (error) {
      return rejectWithValue("Failed to update ticket status");
    }
  }
);

const helpAndSupportSlice = createSlice({
  name: "helpAndSupport",
  initialState,
  reducers: {
    clearTickets: (state) => {
      state.tickets = [];
      state.totalCount = 0;
    },
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    updateTicketStatus: (state, action: PayloadAction<{ id: number; status: Ticket["status"] }>) => {
      const index = state.tickets.findIndex((t) => t.id === action.payload.id);
      if (index !== -1) state.tickets[index].status = action.payload.status;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTickets.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTickets.fulfilled, (state, action) => {
        state.loading = false;
        state.tickets = action.payload.tickets;
        state.totalCount = action.payload.totalCount;
        state.currentPage = action.payload.currentPage;
        state.searchQuery = action.payload.searchQuery;
        if (action.payload.sortField) state.sortField = action.payload.sortField;
        if (action.payload.sortOrder) state.sortOrder = action.payload.sortOrder;
      })
      .addCase(fetchTickets.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(changeTicketStatus.fulfilled, (state, action) => {
        const index = state.tickets.findIndex((t) => t.id === action.payload.id);
        if (index !== -1) state.tickets[index].status = action.payload.status;
      })
      .addCase(changeTicketStatus.rejected, (state, action) => {
        state.error = action.payload as string;
      });
  },
});

export const { clearTickets, setSearchQuery, updateTicketStatus } = helpAndSupportSlice.actions;
export default helpAndSupportSlice.reducer;
