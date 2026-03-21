import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchCARequests, approveCA, rejectCA } from "../Redux/adminSlice";

export default function CARequests() {
  const dispatch = useDispatch();
  const adminState = useSelector((state) => state.admin);

  const requests = adminState.requests || [];
  const loading = adminState?.loading || false;
  const error = adminState?.error;

  useEffect(() => {
    dispatch(fetchCARequests());
  }, [dispatch]);

  return (
    <div className="p-6 text-white min-h-screen bg-[#0d1526]">
      <h1 className="text-2xl font-bold mb-6">Campus Ambassador Requests</h1>

      {loading ? (
        <p>Loading...</p>
      ) : error ? (
        <div className="space-y-3">
          <p className="text-red-400">
            Failed to load requests. {typeof error === "string" ? error : ""}
          </p>
          <button
            type="button"
            onClick={() => dispatch(fetchCARequests())}
            className="px-4 py-2 rounded bg-white/10 hover:bg-white/20 transition"
          >
            Retry
          </button>
        </div>
      ) : requests.length === 0 ? (
        <p className="text-white/70">No pending CA requests found.</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#0f172a] shadow-[0_12px_40px_rgba(0,0,0,0.35)]">
          <table className="w-full min-w-[940px] text-sm">
            <thead className="bg-[#1a2238] text-slate-200">
              <tr>
                <th className="px-4 py-3 text-left font-semibold tracking-wide uppercase text-xs">Name</th>
                <th className="px-4 py-3 text-left font-semibold tracking-wide uppercase text-xs">ABH ID</th>
                <th className="px-4 py-3 text-left font-semibold tracking-wide uppercase text-xs">Phone</th>
                <th className="px-4 py-3 text-left font-semibold tracking-wide uppercase text-xs">College</th>
                <th className="px-4 py-3 text-left font-semibold tracking-wide uppercase text-xs">Referrals</th>
                <th className="px-4 py-3 text-left font-semibold tracking-wide uppercase text-xs">Referral Names</th>
                <th className="px-4 py-3 text-left font-semibold tracking-wide uppercase text-xs">Actions</th>
              </tr>
            </thead>

            <tbody>
              {requests.map((user, index) => (
                <tr
                  key={user.ABH_ID || `${user.fullName || "request"}-${index}`}
                  className={`border-t border-white/10 ${
                    index % 2 === 0 ? "bg-white/[0.02]" : "bg-white/[0.05]"
                  } hover:bg-indigo-500/10 transition-colors`}
                >
                  <td className="px-4 py-3 font-medium">{user.fullName || "-"}</td>
                  <td className="px-4 py-3 font-mono text-cyan-200">{user.ABH_ID}</td>
                  <td className="px-4 py-3 text-slate-300">{user.phoneNumber || "-"}</td>
                  <td className="px-4 py-3 text-slate-300">{user.institution || "-"}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex rounded-full border border-amber-400/40 bg-amber-400/10 px-2.5 py-1 text-xs text-amber-200">
                      {user.totalReferrals || 0}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-300">
                    {user.referralDetails?.length
                      ? user.referralDetails.map((r) => r.fullName).join(", ")
                      : "No referrals"}
                  </td>

                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => user.ABH_ID && dispatch(approveCA(user.ABH_ID))}
                        disabled={!user.ABH_ID}
                        className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold hover:bg-emerald-500 transition disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Approve
                      </button>

                      <button
                        onClick={() => user.ABH_ID && dispatch(rejectCA(user.ABH_ID))}
                        disabled={!user.ABH_ID}
                        className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold hover:bg-rose-500 transition disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Reject
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
