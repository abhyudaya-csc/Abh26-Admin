import { useEffect, useState } from "react";
import api from "../../api/adminApi"

export default function Leaderboard() {
  const [data, setData] = useState([]);

  useEffect(() => {
    api.get("admin/ambassador/leaderboard").then((res) => {
      setData(res.data.leaderboard);
    });
  }, []);

  return (
    <div className="p-6 text-white bg-[#0d1526] min-h-screen">
      <h1 className="text-xl mb-4">Leaderboard</h1>

      {data.map((user, index) => (
        <div key={user.ABH_ID} className="bg-white/5 p-4 mb-3 rounded">
          <p>
            #{index + 1} - {user.fullName}
          </p>
          <p>{user.totalReferrals} referrals</p>
        </div>
      ))}
    </div>
  );
}


