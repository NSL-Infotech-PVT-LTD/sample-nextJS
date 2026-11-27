import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

interface Car {
  id: number;
  vehicle_name: string;
  model_year: string;
  status: string;
  CarType?: {
    type: string;
    image: string;
  };
  // add more fields as needed
}

interface CarListState {
  carList: Car[];
  loading: boolean;
  error: string | null;
}

const initialState: CarListState = {
  carList: [],
  loading: false,
  error: null,
};

export const fetchCarsByUser = createAsyncThunk(
  'cars/fetchCarsByUser',
  async (userId: string, thunkAPI) => {
    try {
      const response = await axios.get(`/admin/cars/list-by-user/${userId}`);
      return response.data.data;
    } catch (error: any) {
      return thunkAPI.rejectWithValue(error.response?.data?.message || 'Failed to fetch');
    }
  }
);

const carListByUserSlice = createSlice({
  name: 'carListByUser',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCarsByUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCarsByUser.fulfilled, (state, action) => {
        state.loading = false;
        state.carList = action.payload;
      })
      .addCase(fetchCarsByUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export default carListByUserSlice.reducer;
