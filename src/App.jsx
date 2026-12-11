import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import ServicePage from "./pages/ServicePage";
import VisitRequestPage from "./pages/VisitRequestPage";
import FeedbackPage from "./pages/FeedbackPage";

// सर्व routes इथे आहेत
export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Citizen (login आवश्यक) */}
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/services/meeting" element={<VisitRequestPage />} />
        <Route path="/services/opinion" element={<FeedbackPage />} />
        <Route path="/services/:type" element={<ServicePage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
