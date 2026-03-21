import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/adminApi";

// 🔥 Fetch CA Requests
export const fetchCARequests = createAsyncThunk(
  "admin/fetchCARequests",
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get("admin/ca-requests");
      const requests =
        res.data?.requests ||
        res.data?.data?.requests ||
        res.data?.data ||
        [];
      return Array.isArray(requests) ? requests : [];
    } catch (err) {
      return rejectWithValue(
        err.response?.data || err.message || "Failed to fetch CA requests"
      );
    }
  }
);

// 🔥 Approve
export const approveCA = createAsyncThunk(
  "admin/approveCA",
  async (ABH_ID, { rejectWithValue }) => {
    try {
      await api.post("admin/approve-ca", { ABH_ID });
      return ABH_ID;
    } catch (err) {
      return rejectWithValue(err.response?.data);
    }
  }
);

// 🔥 Reject
export const rejectCA = createAsyncThunk(
  "admin/rejectCA",
  async (ABH_ID, { rejectWithValue }) => {
    try {
      await api.post("admin/reject-ca", { ABH_ID });
      return ABH_ID;
    } catch (err) {
      return rejectWithValue(err.response?.data);
    }
  }
);

const adminSlice = createSlice({
  name: "admin",
  initialState: {
    requests: [],
    loading: false,
    error: null,
  },
  reducers: {},

  extraReducers: (builder) => {
    builder
      .addCase(fetchCARequests.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCARequests.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        state.requests = action.payload;
      })
      .addCase(fetchCARequests.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action.payload?.message ||
          action.payload?.error ||
          action.payload ||
          "Failed to fetch CA requests";
      })

      .addCase(approveCA.fulfilled, (state, action) => {
        state.requests = state.requests.filter(
          (u) => u.ABH_ID !== action.payload
        );
      })

      .addCase(rejectCA.fulfilled, (state, action) => {
        state.requests = state.requests.filter(
          (u) => u.ABH_ID !== action.payload
        );
      });
  },
});

export default adminSlice.reducer;
