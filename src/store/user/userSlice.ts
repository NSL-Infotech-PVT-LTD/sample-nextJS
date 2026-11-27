

// store/user/userSlice.ts
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import axiosInstance from '@/utils/axiosInstance';

interface UserData {
  id: number;
  name: string;
  email: string;
  phone_no: string | null;
  status: string;
  emergency_count?: number;
}

interface UserState {
  users: UserData[];
  totalCount: number;
  loading: boolean;
  error: string | null;
  currentChunkIndex: number;
  searchQuery: string;
  sortField?: string;
  sortOrder?: "asc" | "desc";
}

const initialState: UserState = {
  users: [],
  totalCount: 0,
  loading: false,
  error: null,
  currentChunkIndex: 0,
  searchQuery: '',
  sortField: 'createdAt',
  sortOrder: 'desc',
};

export const fetchUsers = createAsyncThunk(
  "user/fetchUsers",
  async (
    params: { page: number; limit: number; searchQuery?: string; sortField?: string; sortOrder?: "asc" | "desc" },
    { rejectWithValue }
  ) => {
    try {
      const start = (params.page - 1) * params.limit;

      const res = await axiosInstance.get("/admin/user/list", {
        params: {
          start,
          limit: params.limit,
          search: params.searchQuery || "",
          sortField: params.sortField || "createdAt",
          sortOrder: params.sortOrder || "desc",
        },
      });

      const { users, totalCount } = res.data.data; // ✅ matches backend response

      return {
        users,
        totalCount,
        page: params.page,
        searchQuery: params.searchQuery || "",
        sortField: params.sortField || "createdAt",
        sortOrder: params.sortOrder || "desc",
      };
    } catch (error) {
      return rejectWithValue("Failed to fetch users");
    }
  }
);

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    clearUsers: (state) => {
      state.users = [];
      state.totalCount = 0;
    },
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    updateUserStatus: (
      state,
      action: PayloadAction<{ id: number; status: string }>
    ) => {
      const { id, status } = action.payload;
      const userIndex = state.users.findIndex((u) => u.id === id);
      if (userIndex !== -1) {
        state.users[userIndex].status = status;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUsers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.users = action.payload.users;
        state.totalCount = action.payload.totalCount;
        state.searchQuery = action.payload.searchQuery;
        if (action.payload.sortField) state.sortField = action.payload.sortField;
        if (action.payload.sortOrder) state.sortOrder = action.payload.sortOrder;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});


export const { clearUsers, setSearchQuery, updateUserStatus } = userSlice.actions;
export default userSlice.reducer;
