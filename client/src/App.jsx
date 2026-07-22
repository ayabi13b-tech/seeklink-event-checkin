import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import UploadExcel from "./pages/UploadExcel";
import Attendees from "./pages/Attendees";
import AttendeeDetail from "./pages/AttendeeDetail";
import Scanner from "./pages/Scanner";
import SendEmails from "./pages/SendEmails";
import CheckinLanding from "./pages/CheckinLanding";
import ProtectedRoute from "./components/ProtectedRoute";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/login" element={<Login />} />

      {/* Public: this is the actual URL encoded inside each QR code */}
      <Route path="/checkin/:token" element={<CheckinLanding />} />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/upload"
        element={
          <ProtectedRoute>
            <UploadExcel />
          </ProtectedRoute>
        }
      />
      <Route
        path="/attendees"
        element={
          <ProtectedRoute>
            <Attendees />
          </ProtectedRoute>
        }
      />
      <Route
        path="/attendees/:id"
        element={
          <ProtectedRoute>
            <AttendeeDetail />
          </ProtectedRoute>
        }
      />
      <Route
        path="/scanner"
        element={
          <ProtectedRoute>
            <Scanner />
          </ProtectedRoute>
        }
      />
      <Route
        path="/send-emails"
        element={
          <ProtectedRoute>
            <SendEmails />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
