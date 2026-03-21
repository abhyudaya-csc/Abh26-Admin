import { createSlice } from "@reduxjs/toolkit";
import { REHYDRATE } from "redux-persist";

const userSlice = createSlice({
  name: "user",
  initialState: {
    user: null,
    isLoading: true, // 🔥 IMPORTANT
  },
  reducers: {
    setUser: (state, action) => {
      state.user = action.payload;
      state.isLoading = false;
    },
    logout: (state) => {
      state.user = null;
      state.isLoading = false;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(REHYDRATE, (state, action) => {
      if (action.key !== "root") return;

      const persistedUser = action.payload?.user?.user;
      state.user = persistedUser ?? null;
      state.isLoading = false;
    });
  },
});

export const { setUser, logout } = userSlice.actions;
export default userSlice.reducer;
