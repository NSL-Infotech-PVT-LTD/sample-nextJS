// store/deletedAccounts/deleteReasonsSlice.ts
import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import axiosInstance from "@/utils/axiosInstance";

export interface DeleteReason {
  id: number;
  reason: string;
  status: "active" | "inactive";
  createdAt: string;
  updatedAt: string;
}

interface DeleteReasonsState {
  reasons: DeleteReason[];
  totalCount: number;
  loading: boolean;
  error: string | null;
  currentPage: number;
  searchQuery: string;
  sortField?: string;
  sortOrder?: "asc" | "desc";
}

// initial state
const initialState: DeleteReasonsState = {
  reasons: [],
  totalCount: 0,
  loading: false,
  error: null,
  currentPage: 1,
  searchQuery: "",
  sortField: "createdAt",
  sortOrder: "desc",
};

// fetch reasons
export const fetchDeleteReasons = createAsyncThunk(
  "deleteReasons/fetchDeleteReasons",
  async (
    params: { page: number; limit: number; sortField?: string; sortOrder?: "asc" | "desc"; searchQuery?: string },
    { rejectWithValue }
  ) => {
    try {
      const res = await axiosInstance.get("/admin/deleted-accounts/reasons-list", {
        params: {
          page: params.page,
          limit: params.limit,
          sortField: params.sortField || "createdAt",
          sortOrder: params.sortOrder || "desc",
          search: params.searchQuery || "",
        },
      });

      // Updated to match API response structure
      const { deleteReasons, pagination } = res.data.data;

      return {
        reasons: deleteReasons,
        totalCount: pagination.totalItems,
        currentPage: pagination.currentPage,
        searchQuery: params.searchQuery || "",
        sortField: params.sortField || "createdAt",
        sortOrder: params.sortOrder || "desc",
      };
    } catch (error) {
      console.error("Failed to fetch delete reasons:", error);
      return rejectWithValue("Failed to fetch delete reasons");
    }
  }
);

// add a new reason
export const addDeleteReason = createAsyncThunk(
  "deleteReasons/addDeleteReason",
  async (payload: { reason: string; status?: "active" | "inactive" }, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.post("/admin/deleted-accounts/delete-reasons", payload);
      return res.data.data as DeleteReason;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || "Failed to add delete reason");
    }
  }
);

// delete a reason
export const deleteReason = createAsyncThunk(
  "deleteReasons/deleteReason",
  async (id: number, { rejectWithValue }) => {
    try {
      await axiosInstance.delete(`/admin/deleted-accounts/delete-reasons/${id}`);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || "Failed to delete reason");
    }
  }
);

// change reason status
export const changeReasonStatus = createAsyncThunk(
  "deleteReasons/changeReasonStatus",
  async (params: { id: number; status: "active" | "inactive" }, { rejectWithValue }) => {
    try {
      await axiosInstance.post(`/admin/deleted-accounts/delete-reasons/${params.id}/status`, {
        status: params.status,
      });
      return params;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || "Failed to update reason status");
    }
  }
);

const deleteReasonsSlice = createSlice({
  name: "deleteReasons",
  initialState,
  reducers: {
    clearReasons: (state) => {
      state.reasons = [];
      state.totalCount = 0;
    },
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDeleteReasons.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDeleteReasons.fulfilled, (state, action) => {
        state.loading = false;
        state.reasons = action.payload.reasons;
        state.totalCount = action.payload.totalCount;
        state.currentPage = action.payload.currentPage;
        state.searchQuery = action.payload.searchQuery;
        state.sortField = action.payload.sortField;
        state.sortOrder = action.payload.sortOrder;
      })
      .addCase(fetchDeleteReasons.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(addDeleteReason.fulfilled, (state, action) => {
        state.reasons.unshift(action.payload); // add new reason to top
        state.totalCount += 1;
      })
      .addCase(addDeleteReason.rejected, (state, action) => {
        state.error = action.payload as string;
      })

      .addCase(deleteReason.fulfilled, (state, action) => {
        state.reasons = state.reasons.filter((r) => r.id !== action.payload);
        state.totalCount -= 1;
      })
      .addCase(deleteReason.rejected, (state, action) => {
        state.error = action.payload as string;
      })

      .addCase(changeReasonStatus.fulfilled, (state, action) => {
        const index = state.reasons.findIndex((r) => r.id === action.payload.id);
        if (index !== -1) state.reasons[index].status = action.payload.status;
      })
      .addCase(changeReasonStatus.rejected, (state, action) => {
        state.error = action.payload as string;
      });
  },
});

export const { clearReasons, setSearchQuery } = deleteReasonsSlice.actions;
export default deleteReasonsSlice.reducer;
