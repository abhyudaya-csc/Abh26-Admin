import { useState, useEffect } from "react";
import axios from "axios";

const EventAdminPanel = () => {
  const [selectedEvent, setSelectedEvent] = useState("All");
  const [search, setSearch] = useState("");
  const [participants, setParticipants] = useState([]);
  const [eventList, setEventList] = useState([]);
  const [eventsMap, setEventsMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {

        // Fetch users and their events
        const response = await axios.get(
          `${import.meta.env.VITE_BACKEND_API_URL}admin/users-events`,
          { withCredentials: true }
        );

        const users = response.data.users;

        const allEventIds = [];

        // Extract all eventIds
        users.forEach((user) => {
          if (user.eventsPaid) {
            Object.values(user.eventsPaid).forEach((eventArray) => {
              if (Array.isArray(eventArray)) {
                eventArray.forEach((event) => {
                  allEventIds.push(event.eventId);
                });
              }
            });
          }
        });

        // Remove duplicates
        const uniqueEventIds = [...new Set(allEventIds)];

        // Fetch event details
        const eventResponses = await Promise.all(
          uniqueEventIds.map((id) =>
            axios.get(`${import.meta.env.VITE_BACKEND_API_URL}events/${id}`)
          )
        );

        const eventMap = {};
        const eventNames = [];

        eventResponses.forEach((res) => {
          const event = res.data;
          const id = event.eventId || event._id || event.id;
          const name = event.eventName || event.name || "Unknown Event";

          if (id) {
            eventMap[id] = name;
          }
          eventNames.push(name);
        });

        setEventsMap(eventMap);
        setEventList(["All", ...eventNames]);
        setParticipants(users);
        setLoading(false);

      } catch (err) {
        console.log(err);
        setError("Failed to fetch data");
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Search filter
  let filteredParticipants = participants.filter(
    (participant) =>
      participant.ABH_ID?.includes(search) ||
      participant.fullName?.toLowerCase().includes(search.toLowerCase()) ||
      participant.email?.toLowerCase().includes(search.toLowerCase()) ||
      participant.phoneNumber?.toString().includes(search)
  );

  // Event filter
  if (selectedEvent !== "All") {
    filteredParticipants = filteredParticipants.filter((participant) =>
      participant.eventsPaid &&
      Object.values(participant.eventsPaid)
        .flat()
        .some((event) => eventsMap[event.eventId] === selectedEvent)
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0d1526] p-6 text-white">
        <p>Loading data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#0d1526] p-6 text-white">
        <p className="text-red-400">{error}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0d1526] p-6 text-white">
      <h1 className="text-2xl font-bold mb-6">Event Registrations</h1>

      {/* Controls */}
      <div className="mb-6 rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-sm">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        <input
          type="text"
          placeholder="Search by Name, ABH ID, Email, Phone"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
            className="md:col-span-7 w-full rounded-xl border border-white/15 bg-[#121a2c] px-4 py-2.5 text-sm text-white placeholder:text-slate-400 outline-none focus:border-cyan-400"
        />

        <select
            className="md:col-span-3 w-full rounded-xl border border-white/15 bg-[#121a2c] px-4 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
          value={selectedEvent}
          onChange={(e) => setSelectedEvent(e.target.value)}
        >
          {eventList.map((event, index) => (
            <option key={index} value={event}>
              {event}
            </option>
          ))}
        </select>

        <button
            className="md:col-span-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold hover:bg-rose-500 transition"
          onClick={() => {
            setSearch("");
            setSelectedEvent("All");
          }}
        >
          Clear All
        </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#0f172a] shadow-[0_12px_40px_rgba(0,0,0,0.35)]">
        <table className="w-full min-w-[880px] text-sm">
          <thead className="bg-[#1a2238] text-slate-200">
            <tr>
              <th className="px-4 py-3 text-left font-semibold tracking-wide uppercase text-xs">ABH ID</th>
              <th className="px-4 py-3 text-left font-semibold tracking-wide uppercase text-xs">Name</th>
              <th className="px-4 py-3 text-left font-semibold tracking-wide uppercase text-xs">Email</th>
              <th className="px-4 py-3 text-left font-semibold tracking-wide uppercase text-xs">Phone</th>
              <th className="px-4 py-3 text-left font-semibold tracking-wide uppercase text-xs">Events</th>
            </tr>
          </thead>

          <tbody>
            {filteredParticipants.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                  No participants found for this filter.
                </td>
              </tr>
            ) : (
              filteredParticipants.map((participant, index) => {
                const eventNames =
                  participant.eventsPaid &&
                  Object.values(participant.eventsPaid)
                    .flat()
                    .map((event) =>
                      event.eventName ||
                      eventsMap[event.eventId] ||
                      event.eventId ||
                      event
                    )
                    .filter(Boolean);

                return (
                  <tr
                    key={participant.ABH_ID}
                    className={`border-t border-white/10 ${
                      index % 2 === 0 ? "bg-white/[0.02]" : "bg-white/[0.05]"
                    } hover:bg-cyan-500/10 transition-colors`}
                  >
                    <td className="px-4 py-3 font-mono text-cyan-200">{participant.ABH_ID}</td>
                    <td className="px-4 py-3 font-medium">{participant.fullName || "-"}</td>
                    <td className="px-4 py-3 text-slate-300">{participant.email || "-"}</td>
                    <td className="px-4 py-3 text-slate-300">{participant.phoneNumber || "-"}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-2">
                        {eventNames?.length ? (
                          eventNames.map((name, i) => (
                            <span
                              key={`${participant.ABH_ID}-${i}`}
                              className="rounded-full border border-cyan-400/40 bg-cyan-400/10 px-2.5 py-1 text-xs text-cyan-200"
                            >
                              {name}
                            </span>
                          ))
                        ) : (
                          <span className="text-slate-400">No events</span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default EventAdminPanel;
