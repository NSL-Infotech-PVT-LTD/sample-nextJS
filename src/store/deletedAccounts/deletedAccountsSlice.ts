// store/deletedAccounts/deletedAccountsSlice.ts
import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import axiosInstance from "@/utils/axiosInstance";

interface User {
  id: number;
  name: string;
  email: string;
  phone_no: string | null;
}

interface DeleteReason {
  id: number;
  reason: string;
}

export interface DeletedAccount {
  id: number;
  user_id: number;
  delete_account_reason_id: number | null;
  reason: string;
  status: "active" | "inactive";
  createdAt: string;
  updatedAt: string;
  user: User;
  deleteReason: DeleteReason | null;
}

interface DeletedAccountsState {
  deletedAccounts: DeletedAccount[];
  totalCount: number;
  loading: boolean;
  error: string | null;
  currentPage: number;
  searchQuery: string;
  sortField?: string;
  sortOrder?: "asc" | "desc";
}

const initialState: DeletedAccountsState = {
  deletedAccounts: [],
  totalCount: 0,
  loading: false,
  error: null,
  currentPage: 1,
  searchQuery: "",
  sortField: "createdAt",
  sortOrder: "desc",
};

// Fetch deleted accounts with pagination, sort
export const fetchDeletedAccounts = createAsyncThunk(
  "deletedAccounts/fetchDeletedAccounts",
  async (
    params: { page: number; limit: number; sortField?: string; sortOrder?: "asc" | "desc"; searchQuery?: string },
    { rejectWithValue }
  ) => {
    try {
      const res = await axiosInstance.get("/admin/deleted-accounts/list", {
        params: {
          page: params.page,
          limit: params.limit,
          sortField: params.sortField || "createdAt",
          sortOrder: params.sortOrder || "desc",
          search: params.searchQuery || "",
        },
      });

      // Updated to match API response structure
      const { deletedAccounts, pagination } = res.data.data;

      return {
        deletedAccounts: deletedAccounts,
        totalCount: pagination.totalItems,
        currentPage: pagination.currentPage,
        searchQuery: params.searchQuery || "",
        sortField: params.sortField || "createdAt",
        sortOrder: params.sortOrder || "desc",
      };
    } catch (error) {
      console.error("Failed to fetch deleted accounts:", error);
      return rejectWithValue("Failed to fetch deleted accounts");
    }
  }
);

const deletedAccountsSlice = createSlice({
  name: "deletedAccounts",
  initialState,
  reducers: {
    clearDeletedAccounts: (state) => {
      state.deletedAccounts = [];
      state.totalCount = 0;
    },
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    updateDeletedAccountStatus: (state, action: PayloadAction<{ id: number; status: "active" | "inactive" }>) => {
      const index = state.deletedAccounts.findIndex((d) => d.id === action.payload.id);
      if (index !== -1) state.deletedAccounts[index].status = action.payload.status;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDeletedAccounts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDeletedAccounts.fulfilled, (state, action) => {
        state.loading = false;
        state.deletedAccounts = action.payload.deletedAccounts;
        state.totalCount = action.payload.totalCount;
        state.currentPage = action.payload.currentPage;
        state.searchQuery = action.payload.searchQuery;
        if (action.payload.sortField) state.sortField = action.payload.sortField;
        if (action.payload.sortOrder) state.sortOrder = action.payload.sortOrder;
      })
      .addCase(fetchDeletedAccounts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearDeletedAccounts, setSearchQuery, updateDeletedAccountStatus } = deletedAccountsSlice.actions;
export default deletedAccountsSlice.reducer;
