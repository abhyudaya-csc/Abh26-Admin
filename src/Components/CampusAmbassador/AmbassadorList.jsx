import { useEffect, useState } from "react";
import api from "../../api/adminApi";

export default function AmbassadorList() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAmbassadors = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await api.get("admin/ambassador");
        const ambassadors =
          res.data?.ambassadors ||
          res.data?.data?.ambassadors ||
          res.data?.data ||
          [];
        setData(Array.isArray(ambassadors) ? ambassadors : []);
      } catch (err) {
        setError(err.response?.data || "Failed to fetch ambassadors");
      } finally {
        setLoading(false);
      }
    };

    fetchAmbassadors();
  }, []);

  return (
    <div className="p-6 text-white bg-[#0d1526] min-h-screen">
      <h1 className="text-xl mb-4">All Ambassadors</h1>

      {loading ? <p>Loading...</p> : null}
      {!loading && error ? (
        <p className="text-red-400">
          Failed to load ambassadors. {typeof error === "string" ? error : ""}
        </p>
      ) : null}
      {!loading && !error && data.length === 0 ? (
        <p className="text-white/70">No ambassadors found.</p>
      ) : null}

      {!loading && !error
        ? data.map((a) => (
            <div key={a.ABH_ID} className="bg-white/5 p-4 mb-3 rounded">
              <p>{a.fullName}</p>
              <p>{a.totalReferrals} referrals</p>
            </div>
          ))
        : null}
    </div>
  );
}
