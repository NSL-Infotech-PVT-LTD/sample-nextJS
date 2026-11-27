// import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
// import axiosInstance from '@/utils/axiosInstance';

// interface data {
//   id: number;
//   type: string;
//   image: File | string;
//   status: string;
//   createdAt: string;
//   updatedAt: string;
// }

// interface CarState {
//   cars: data[];
//   totalCount: number;
//   loading: boolean;
//   error: string | null;
//   currentChunkIndex: number;
//   searchQuery: string;
// }

// const initialState: CarState = {
//   cars: [],
//   totalCount: 0,
//   loading: false,
//   error: null,
//   currentChunkIndex: 0,
//   searchQuery: '',
// };

// // ✅ Fetch cars paginated
// export const fetchCars = createAsyncThunk(
//   'car/fetchCars',
//   async (
//     params: { chunkIndex: number; chunkSize: number; searchQuery?: string },
//     { rejectWithValue }
//   ) => {
//     try {
//       const start = params.chunkIndex * params.chunkSize;
//       const res = await axiosInstance.get('/admin/car-type/list', {
//         params: {
//           start,
//           length: params.chunkSize,
//           search: params.searchQuery || '',
//         },
//       });

//       const cars = res.data.data;
//       const totalCount = Array.isArray(res.data.data) ? res.data.data.length : 0;

//       return {
//         cars,
//         totalCount,
//         chunkIndex: params.chunkIndex,
//         searchQuery: params.searchQuery || '',
//       };
//     } catch (error) {
//       return rejectWithValue('Failed to fetch cars');
//     }
//   }
// );

// const carSlice = createSlice({
//   name: 'car',
//   initialState,
//   reducers: {
//     clearCars: (state) => {
//       state.cars = [];
//       state.currentChunkIndex = 0;
//     },
//     setCarSearchQuery: (state, action: PayloadAction<string>) => {
//       state.searchQuery = action.payload;
//     },
//     updateCarStatus: (state, action: PayloadAction<{ id: number; status: string }>) => {
//       const { id, status } = action.payload;
//       const index = state.cars.findIndex((car) => car.id === id);
//       if (index !== -1) {
//         state.cars[index] = {
//           ...state.cars[index],
//           status,
//         };
//       }
//     },
//   },
//   extraReducers: (builder) => {
//     builder
//       .addCase(fetchCars.pending, (state) => {
//         state.loading = true;
//         state.error = null;
//       })
//       .addCase(fetchCars.fulfilled, (state, action) => {
//         state.loading = false;
//         state.cars = action.payload.cars.slice().sort((a: { id: number }, b: { id: number }) => a.id - b.id);
//         state.totalCount = action.payload.totalCount;
//         state.currentChunkIndex = action.payload.chunkIndex;
//         state.searchQuery = action.payload.searchQuery;
//       })
//       .addCase(fetchCars.rejected, (state, action) => {
//         state.loading = false;
//         state.error = action.payload as string;
//       });
//   },
// });

// export const { clearCars, setCarSearchQuery, updateCarStatus } = carSlice.actions;
// export default carSlice.reducer;


import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import axiosInstance from '@/utils/axiosInstance';

interface CarData {
  id: number;
  type: string;
  image: File | string;
  status: string;
  is_for_delivery: string;
  is_for_rental: string;
  package_weight?: string | null;
  createdAt: string;
  updatedAt: string;
}

interface CarState {
  cars: CarData[];
  totalCount: number;
  loading: boolean;
  error: string | null;
  currentChunkIndex: number;
  searchQuery: string;
  sortField: string;            // ✅ new
  sortOrder: "asc" | "desc";    // ✅ new
}

const initialState: CarState = {
  cars: [],
  totalCount: 0,
  loading: false,
  error: null,
  currentChunkIndex: 0,
  searchQuery: '',
  sortField: 'createdAt',
  sortOrder: 'desc',
};

// Fetch cars with proper pagination and search
export const fetchCars = createAsyncThunk(
  'cars/fetchCars',
  async (
    params: { 
      chunkIndex: number; 
      chunkSize: number; 
      searchQuery?: string;
      sortField?: string;
      sortOrder?: "asc" | "desc";
    },
    { rejectWithValue }
  ) => {
    try {
      const { 
        chunkIndex, 
        chunkSize, 
        searchQuery = ''
        , sortField = 'createdAt',
        sortOrder = 'desc'
      } = params;
      
      const start = chunkIndex * chunkSize;
      
      const response = await axiosInstance.get('/admin/car-type/list', {
        params: {
          start,
          limit: chunkSize,
          search: searchQuery,
          sortField,
          sortOrder,
        },
      });

      // Assuming your API returns { data: { carTypes: [...], totalCount: number } }
      const { carTypes, totalCount } = response.data.data;

      return {
        cars: carTypes || [],
        totalCount: totalCount || 0,
        chunkIndex,
        searchQuery,
      };
    } catch (error: any) {
      console.error('Fetch cars error:', error);
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch cars');
    }
  }
);

// Add car
export const addCar = createAsyncThunk(
  'cars/addCar',
  async (carData: FormData, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post('/admin/car-type', carData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to add car');
    }
  }
);

// Update car
export const updateCar = createAsyncThunk(
  'cars/updateCar',
  async (
    { id, carData }: { id: string | number; carData: FormData },
    { rejectWithValue }
  ) => {
    try {
      const response = await axiosInstance.put(`/admin/car-type/${id}`, carData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update car');
    }
  }
);

// Delete car
export const deleteCar = createAsyncThunk(
  'cars/deleteCar',
  async (id: string | number, { rejectWithValue }) => {
    try {
      await axiosInstance.delete(`/admin/car-type/${id}`);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete car');
    }
  }
);

const carsSlice = createSlice({
  name: 'cars',
  initialState,
  reducers: {
    // Clear cars data
    clearCars: (state) => {
      state.cars = [];
      state.totalCount = 0;
      state.currentChunkIndex = 0;
    },
    
    // Set search query
    setCarSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    
    // Update car status locally (for immediate UI feedback)
    updateCarStatus: (state, action: PayloadAction<{ id: number; status: string }>) => {
      const { id, status } = action.payload;
      const carIndex = state.cars.findIndex((car) => car.id === id);
      if (carIndex !== -1) {
        state.cars[carIndex] = {
          ...state.cars[carIndex],
          status,
        };
      }
    },
    
    // Update delivery status locally
    updateDeliveryStatus: (
      state, 
      action: PayloadAction<{ id: number; is_for_delivery: string; package_weight?: string }>
    ) => {
      const { id, is_for_delivery, package_weight } = action.payload;
      const carIndex = state.cars.findIndex((car) => car.id === id);
      if (carIndex !== -1) {
        state.cars[carIndex] = {
          ...state.cars[carIndex],
          is_for_delivery,
          ...(package_weight !== undefined && { package_weight }),
        };
      }
    },
    
    // Update rental status locally
    updateRentalStatus: (state, action: PayloadAction<{ id: number; is_for_rental: string }>) => {
      const { id, is_for_rental } = action.payload;
      const carIndex = state.cars.findIndex((car) => car.id === id);
      if (carIndex !== -1) {
        state.cars[carIndex] = {
          ...state.cars[carIndex],
          is_for_rental,
        };
      }
    },
    
    // Reset state
    resetCarsState: () => initialState,
  },
  
  extraReducers: (builder) => {
    // Fetch cars
    builder
      .addCase(fetchCars.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCars.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        state.cars = action.payload.cars;
        state.totalCount = action.payload.totalCount;
        state.currentChunkIndex = action.payload.chunkIndex;
        state.searchQuery = action.payload.searchQuery;
      })
      .addCase(fetchCars.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Add car
    builder
      .addCase(addCar.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addCar.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        // Don't add to local state - instead trigger a refetch
        // This ensures we get the correct pagination and sorting
      })
      .addCase(addCar.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Update car
    builder
      .addCase(updateCar.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateCar.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        // Update the specific car in the local state
        const updatedCar = action.payload;
        const carIndex = state.cars.findIndex((car) => car.id === updatedCar.id);
        if (carIndex !== -1) {
          state.cars[carIndex] = updatedCar;
        }
      })
      .addCase(updateCar.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Delete car
    builder
      .addCase(deleteCar.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteCar.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        // Remove the car from local state
        state.cars = state.cars.filter((car) => car.id !== Number(action.payload));
        state.totalCount = Math.max(0, state.totalCount - 1);
      })
      .addCase(deleteCar.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const {
  clearCars,
  setCarSearchQuery,
  updateCarStatus,
  updateDeliveryStatus,
  updateRentalStatus,
  resetCarsState,
} = carsSlice.actions;

export default carsSlice.reducer;