// // src/store/allBookings/allBookingsSlice.ts
// "use client";

// import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
// import axios from "axios";

// interface Booking {
//   id: number;
//   car_id: number;
//   user_id: number;
//   pickup_datetime: string;
//   drop_datetime: string;
//   status: string;
//   // add other booking fields if needed
// }

// interface AllBookingsState {
//   bookings: Booking[];
//   totalCount: number;
//   loading: boolean;
//   error: string | null;
//   searchQuery: string;
//   page: number;
//   limit: number;
// }

// const initialState: AllBookingsState = {
//   bookings: [],
//   totalCount: 0,
//   loading: false,
//   error: null,
//   searchQuery: "",
//   page: 1,
//   limit: 10,
// };

// // ✅ Fetch all bookings with pagination & search
// export const fetchAllBookings = createAsyncThunk<
//   { bookings: Booking[]; totalCount: number },
//   { page: number; limit: number; search: string },
//   { rejectValue: string }
// >(
//   "allBookings/fetchAllBookings",
//   async ({ page, limit, search }, { rejectWithValue }) => {
//     try {
//       const response = await axios.get(
//         `${process.env.NEXT_PUBLIC_BASE_URL}admin/car-booking/all`,
//         {
//           params: {
//             start: (page - 1) * limit, // 👈 convert page → start (offset)
//             limit,
//             search,
//           },
//           headers: {
//             Authorization:
//               typeof window !== "undefined"
//                 ? `Bearer ${localStorage.getItem("token")}`
//                 : "",
//           },
//         }
//       );

//       // Server shape: { status, code, data: { carBookings: Booking[], totalCount: number } }
//       const data = response?.data?.data ?? {};
//       const bookings: Booking[] = Array.isArray(data.carBookings)
//         ? data.carBookings
//         : [];
//       const totalCount: number = Number(data.totalCount ?? 0);

//       return { bookings, totalCount };
//     } catch (error: any) {
//       return rejectWithValue(
//         error?.response?.data?.message || "Failed to fetch bookings"
//       );
//     }
//   }
// );

// const allBookingsSlice = createSlice({
//   name: "allBookings",
//   initialState,
//   reducers: {
//     setAllBookingsSearchQuery: (state, action: PayloadAction<string>) => {
//       state.searchQuery = action.payload;
//     },
//     setAllBookingsPage: (state, action: PayloadAction<number>) => {
//       state.page = action.payload;
//     },
//   },
//   extraReducers: (builder) => {
//     builder
//       .addCase(fetchAllBookings.pending, (state) => {
//         state.loading = true;
//         state.error = null;
//       })
//       .addCase(fetchAllBookings.fulfilled, (state, action) => {
//         state.loading = false;
//         state.bookings = action.payload.bookings || [];
//         state.totalCount = action.payload.totalCount || 0;
//       })
//       .addCase(fetchAllBookings.rejected, (state, action) => {
//         state.loading = false;
//         state.error = (action.payload as string) || "Failed to fetch bookings";
//       });
//   },
// });

// export const { setAllBookingsSearchQuery, setAllBookingsPage } =
//   allBookingsSlice.actions;

// export default allBookingsSlice.reducer;


// src/store/allBookings/allBookingsSlice.ts
"use client";

import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import axios from "axios";

interface Booking {
  id: number;
  car_id: number;
  user_id: number;
  pickup_datetime: string;
  drop_datetime: string;
  status: string;
  // add other booking fields if needed
}

interface AllBookingsState {
  bookings: Booking[];
  totalCount: number;
  loading: boolean;
  error: string | null;
  searchQuery: string;
  page: number;
  limit: number;
  sortField: string;            // ✅ new
  sortOrder: "asc" | "desc";    // ✅ new
}

const initialState: AllBookingsState = {
  bookings: [],
  totalCount: 0,
  loading: false,
  error: null,
  searchQuery: "",
  page: 1,
  limit: 10,
  sortField: "createdAt",       // default sort field
  sortOrder: "desc",            // default sort order
};

// ✅ Fetch all bookings with pagination, search & sorting
export const fetchAllBookings = createAsyncThunk<
  { bookings: Booking[]; totalCount: number },
  { page: number; limit: number; search: string; sortField?: string; sortOrder?: "asc" | "desc" },
  { rejectValue: string }
>(
  "allBookings/fetchAllBookings",
  async ({ page, limit, search, sortField, sortOrder }, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_BASE_URL}admin/car-booking/all`,
        {
          params: {
            start: (page - 1) * limit, // 👈 convert page → start (offset)
            limit,
            search,
            sortField: sortField || "createdAt",
            sortOrder: sortOrder || "desc",
          },
          headers: {
            Authorization:
              typeof window !== "undefined"
                ? `Bearer ${localStorage.getItem("token")}`
                : "",
          },
        }
      );

      const data = response?.data?.data ?? {};
      const bookings: Booking[] = Array.isArray(data.carBookings)
        ? data.carBookings
        : [];
      const totalCount: number = Number(data.totalCount ?? 0);

      return { bookings, totalCount };
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data?.message || "Failed to fetch bookings"
      );
    }
  }
);

const allBookingsSlice = createSlice({
  name: "allBookings",
  initialState,
  reducers: {
    setAllBookingsSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    setAllBookingsPage: (state, action: PayloadAction<number>) => {
      state.page = action.payload;
    },
    setAllBookingsSort: (state, action: PayloadAction<{ sortField: string; sortOrder: "asc" | "desc" }>) => {
      state.sortField = action.payload.sortField;
      state.sortOrder = action.payload.sortOrder;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAllBookings.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAllBookings.fulfilled, (state, action) => {
        state.loading = false;
        state.bookings = action.payload.bookings || [];
        state.totalCount = action.payload.totalCount || 0;
      })
      .addCase(fetchAllBookings.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Failed to fetch bookings";
      });
  },
});

export const { setAllBookingsSearchQuery, setAllBookingsPage, setAllBookingsSort } =
  allBookingsSlice.actions;

export default allBookingsSlice.reducer;
