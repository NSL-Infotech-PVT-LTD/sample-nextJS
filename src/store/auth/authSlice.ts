// store/auth/authSlice.ts
import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { login } from "./authActions";
import { logoutThunk } from "./logoutThunk";

interface AuthState {
  isAuthenticated: boolean;
  user: { id: number; name: string; email: string } | null;
  token: string | null;
  loading: boolean;
  error: string | null;
}

const tokenFromStorage =
  typeof window !== "undefined" ? localStorage.getItem("token") : null;

let userFromStorage: any = null;
if (typeof window !== "undefined") {
  const rawUser = localStorage.getItem("user");
  if (rawUser) {
    try {
      userFromStorage = JSON.parse(rawUser);
    } catch (e) {
      console.warn("Failed to parse user from localStorage", e);
      userFromStorage = null;
    }
  }
}

const initialState: AuthState = {
  isAuthenticated: !!tokenFromStorage,
  user: userFromStorage,
  token: tokenFromStorage,
  loading: false,
  error: null,
};


const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout(state) {
      localStorage.removeItem("token");
      localStorage.removeItem("deviceToken");
      state.isAuthenticated = false;
      state.user = null;
      state.token = null;
      state.loading = false;
      state.error = null;
    },
    setAuthToken(state, action: PayloadAction<string>) {
      state.token = action.payload;
      state.isAuthenticated = true;
      localStorage.setItem("token", action.payload);
    },
    setUser(state, action: PayloadAction<any>) {
      state.user = action.payload;
      localStorage.setItem("user", JSON.stringify(action.payload));
    },
  },
  extraReducers: (builder) => {
    builder
      // LOGIN
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action: PayloadAction<{ token: string }>) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.token = action.payload.token;
        state.error = null;

        // Ensure token is saved to localStorage
        localStorage.setItem("token", action.payload.token);
      })
      .addCase(login.rejected, (state, action: any) => {
        state.loading = false;
        state.error = action.payload;
      })
      // LOGOUT THUNK
      .addCase(logoutThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(logoutThunk.fulfilled, (state) => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        localStorage.removeItem("deviceToken");
        state.isAuthenticated = false;
        state.user = null;
        state.token = null;
        state.loading = false;
        state.error = null;
      })
      .addCase(logoutThunk.rejected, (state, action: any) => {
        state.loading = false;
        state.error = action.payload || "Logout failed";
      });
  },
});

export const { logout, setAuthToken, setUser } = authSlice.actions;
export default authSlice.reducer;
