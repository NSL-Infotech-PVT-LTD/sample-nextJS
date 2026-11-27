import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import axiosInstance from "@/utils/axiosInstance";

interface Car {
  id: number;
  vehicle_name: string;
  description: string;
  model_year: string;
  status: string;
}

interface CarListState {
  cars: Car[];
  loading: boolean;
  error: string | null;
  totalCount: number;
  currentChunkIndex: number;
  searchQuery: string;
  sortField?: string;
  sortOrder?: "asc" | "desc";
}

const initialState: CarListState = {
  cars: [],
  loading: false,
  error: null,
  totalCount: 0,
  currentChunkIndex: 0,
  searchQuery: "",
  sortField: "createdAt",
  sortOrder: "desc",
};

// Fetch car list -paginated
export const fetchCarList = createAsyncThunk(
  "carList/fetchCarList",
  async (
    params: {
      chunkIndex: number;
      chunkSize: number;
      searchQuery?: string;
      userId?: number;
      sortField?: string;
      sortOrder?: "asc" | "desc";
    },
    { rejectWithValue }
  ) => {
    try {
      const start = params.chunkIndex * params.chunkSize;

      const res = await axiosInstance.get("/admin/cars/list", {
        params: {
          start,
          limit: params.chunkSize,
          search: params.searchQuery || "",
          sortField: params.sortField || "createdAt",
          sortOrder: params.sortOrder || "desc",
        },
      });

      let { cars, totalCount } = res.data.data;

      // Filter by userId if provided
      if (params.userId) {
        cars = cars.filter((car: any) => car.User?.id === params.userId);
        totalCount = cars.length;
      }

      return {
        cars: Array.isArray(cars) ? cars : [],
        totalCount: totalCount || 0,
        chunkIndex: params.chunkIndex,
        searchQuery: params.searchQuery || "",
      };
    } catch (error) {
      return rejectWithValue("Failed to fetch car list");
    }
  }
);

// Delete a car
export const deleteCar = createAsyncThunk(
  "carList/deleteCar",
  async (id: number, { rejectWithValue }) => {
    try {
      await axiosInstance.delete(`/admin/cars/delete/${id}`);
      return id;
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data?.message || "Failed to delete car"
      );
    }
  }
);

// New thunk to change car status
export const changeCarStatus = createAsyncThunk<
  { id: number; status: string },
  { id: number; status: string },
  { rejectValue: string }
>("carList/changeCarStatus", async ({ id, status }, { rejectWithValue }) => {
  try {
    await axiosInstance.post("/admin/cars/change-status", { id, status });
    return { id, status };
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || "Failed to update status"
    );
  }
});

const carListSlice = createSlice({
  name: "carList",
  initialState,
  reducers: {
    clearCarList: (state) => {
      state.cars = [];
      state.currentChunkIndex = 0;
    },
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    updateCarListStatus: (
      state,
      action: PayloadAction<{ id: number; status: string }>
    ) => {
      const { id, status } = action.payload;
      const index = state.cars.findIndex((car) => car.id === id);
      if (index !== -1) {
        state.cars[index].status = status;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCarList.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCarList.fulfilled, (state, action) => {
        state.loading = false;
        state.cars = action.payload.cars;
        state.totalCount = action.payload.totalCount;
        state.currentChunkIndex = action.payload.chunkIndex;
        state.searchQuery = action.payload.searchQuery;
      })
      .addCase(fetchCarList.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(deleteCar.fulfilled, (state, action) => {
        state.cars = state.cars.filter((car) => car.id !== action.payload);
        state.totalCount -= 1;
      })
      .addCase(changeCarStatus.fulfilled, (state, action) => {
        const { id, status } = action.payload;
        const index = state.cars.findIndex((car) => car.id === id);
        if (index !== -1) {
          state.cars[index].status = status;
        }
      });
  },
});

export const { clearCarList, setSearchQuery, updateCarListStatus } =
  carListSlice.actions;
export default carListSlice.reducer;
