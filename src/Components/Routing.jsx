import { BrowserRouter, Routes, Route } from "react-router-dom";
import IndexHome from "./homepage/Index-home";

import Members from "./Team/Members";
// import CampusAmbassadorProgram from "./CampusAmbassador/CampusAmbassadorProgram";
import AuthForm from "./Profile/AuthForm";
import ProfileRoute from "./Profile/ProfileRoute";
import Events from "./Events/Events";
import EventDetail from "./Events/EventDetail";
import { Toaster } from "react-hot-toast";

// import Sponsors from "./Sponsors/Sponsors";
import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import AdminPayment from './Contact/AdminPayment';
import AdminEvents from './Events/AdminEvents';
import AdminUserDet from './Contact/AdminUserDet';
import EventAdminPanel from "./Events/AdminEvents";
import AdminPanel from "./Contact/AdminPayment";
import CARequests from "./CampusAmbassador/CARequests";
import AmbassadorList from "./CampusAmbassador/AmbassadorList";
// import Leaderboard from "./CampusAmbassador/Leaderboard";

const ProtectedRoute = ({ children }) => {
  const { user, isLoading } = useSelector((state) => state.user);

  if (isLoading) {
    return <div className="text-white p-6">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/profile" replace />;
  }

  return children;
};
function Routing() {
  return (
    <div
      style={{
        paddingLeft: "calc(var(--sidebar-width) + 0px)", // Ensure px unit
        width: "100%",
      }}
      className="min-h-screen bg-gray-900"
    >
      <Toaster />

     <Routes>
  <Route path="/profile" element={<ProfileRoute />} />

  <Route path="/" element={<ProtectedRoute><IndexHome /></ProtectedRoute>} />

  <Route path="/payment" element={<ProtectedRoute><AdminPanel /></ProtectedRoute>} />
  <Route path="/events" element={<ProtectedRoute><EventAdminPanel /></ProtectedRoute>} />
  <Route path="/events/:id" element={<ProtectedRoute><EventDetail /></ProtectedRoute>} />
  <Route path="/adminevent" element={<ProtectedRoute><AdminEvents /></ProtectedRoute>} />
  <Route path="/admpay" element={<ProtectedRoute><AdminPayment /></ProtectedRoute>} />
  <Route path="/admuserdet" element={<ProtectedRoute><AdminUserDet /></ProtectedRoute>} />


  <Route path="/admin/ca-requests" element={<ProtectedRoute><CARequests /></ProtectedRoute>} />
  <Route path="/admin/ambassadors" element={<ProtectedRoute><AmbassadorList /></ProtectedRoute>} />
  <Route path="/ca-requests" element={<Navigate to="/admin/ca-requests" replace />} />
  <Route path="/ambassadors" element={<Navigate to="/admin/ambassadors" replace />} />
  <Route path="/admin/ambassador" element={<Navigate to="/admin/ambassadors" replace />} />
  {/* <Route path="/admin/leaderboard" element={<ProtectedRoute><Leaderboard /></ProtectedRoute>} /> */}
</Routes>
    </div>
  
  );
}

export default Routing;
