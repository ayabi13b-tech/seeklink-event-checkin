import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Users,
  UserCheck,
  UserX,
  Upload,
  QrCode,
  List,
  ScanLine,
  Mail
} from "lucide-react";
import Navbar from "../components/Navbar";
import StatCard from "../components/StatCard";
import { getDashboardStats, generateQR } from "../api/endpoints";

export default function Dashboard() {
  const [stats, setStats] = useState({ totalRegistered: 0, checkedIn: 0, remaining: 0 });
  const [loading, setLoading] = useState(true);
  const [qrStatus, setQrStatus] = useState("");
  const navigate = useNavigate();

  async function loadStats() {
    try {
      const res = await getDashboardStats();
      setStats(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStats();
    const interval = setInterval(loadStats, 15000); // auto-refresh every 15s
    return () => clearInterval(interval);
  }, []);

  async function handleGenerateQR() {
    setQrStatus("Generating...");
    try {
      const res = await generateQR();
      setQrStatus(res.data.message);
    } catch (err) {
      setQrStatus(err.response?.data?.message || "Failed to generate QR codes.");
    }
  }

  const actions = [
    { label: "Upload Excel", icon: Upload, onClick: () => navigate("/upload") },
    { label: "Generate QR Codes", icon: QrCode, onClick: handleGenerateQR },
    { label: "Attendees", icon: List, onClick: () => navigate("/attendees") },
    { label: "Scanner", icon: ScanLine, onClick: () => navigate("/scanner") },
    { label: "Send Emails", icon: Mail, onClick: () => navigate("/send-emails") }
  ];

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h1>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <StatCard
            label="Total Registered"
            value={loading ? "…" : stats.totalRegistered}
            icon={Users}
            colorClass="bg-blue-600"
          />
          <StatCard
            label="Checked In"
            value={loading ? "…" : stats.checkedIn}
            icon={UserCheck}
            colorClass="bg-green-600"
          />
          <StatCard
            label="Remaining"
            value={loading ? "…" : stats.remaining}
            icon={UserX}
            colorClass="bg-amber-600"
          />
        </div>

        {qrStatus && (
          <div className="mb-6 text-sm bg-blue-50 border border-blue-200 text-blue-800 px-4 py-2 rounded-lg">
            {qrStatus}
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {actions.map(({ label, icon: Icon, onClick }) => (
            <button
              key={label}
              onClick={onClick}
              className="bg-white border border-gray-100 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition rounded-xl p-5 flex flex-col items-center gap-2 text-center"
            >
              <Icon size={26} className="text-brand" />
              <span className="text-sm font-medium text-gray-800">{label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
