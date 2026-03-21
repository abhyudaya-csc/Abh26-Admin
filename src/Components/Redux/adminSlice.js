import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/adminApi";

const pickString = (...values) => {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }
  }
  return "";
};

const pickNumber = (...values) => {
  for (const value of values) {
    if (typeof value === "number" && Number.isFinite(value)) {
      return value;
    }
    if (typeof value === "string" && value.trim() !== "") {
      const parsed = Number(value);
      if (!Number.isNaN(parsed)) {
        return parsed;
      }
    }
  }
  return 0;
};

const normalizeReferralDetails = (item) => {
  if (!Array.isArray(item)) return [];
  return item.map((ref) => ({
    fullName: pickString(ref?.fullName, ref?.name, ref?.referredName),
  }));
};

const normalizeCARequest = (item = {}) => {
  const user = item?.user || item?.student || item?.ambassador || {};

  return {
    ABH_ID: pickString(item?.ABH_ID, item?.abhId, item?.userId, user?.ABH_ID, user?.abhId),
    fullName: pickString(item?.fullName, item?.name, user?.fullName, user?.name),
    phoneNumber: pickString(item?.phoneNumber, item?.phone, item?.mobile, user?.phoneNumber, user?.phone),
    institution: pickString(item?.institution, item?.college, item?.collegeName, user?.institution, user?.college),
    totalReferrals: pickNumber(item?.totalReferrals, item?.referralsCount, item?.totalReferral, item?.referrals),
    referralDetails: normalizeReferralDetails(item?.referralDetails || item?.referrals || item?.referredUsers),
  };
};

const extractCARequests = (resData) => {
  const list =
    resData?.requests ||
    resData?.transactions ||
    resData?.caRequests ||
    resData?.pendingRequests ||
    resData?.data?.requests ||
    resData?.data?.transactions ||
    resData?.data?.caRequests ||
    resData?.data?.pendingRequests ||
    resData?.data ||
    [];

  if (!Array.isArray(list)) return [];

  return list.map(normalizeCARequest);
};

export const fetchCARequests = createAsyncThunk(
  "admin/fetchCARequests",
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get("admin/ca-requests");
      return extractCARequests(res.data);
    } catch (err) {
      return rejectWithValue(
        err.response?.data || err.message || "Failed to fetch CA requests"
      );
    }
  }
);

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
