import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Search, Eye, RefreshCw, CheckCircle2 } from "lucide-react";
import Navbar from "../components/Navbar";
import { getAttendees, generateQR, manualCheckin } from "../api/endpoints";

export default function Attendees() {
  const [attendees, setAttendees] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [actionMessage, setActionMessage] = useState("");
  const navigate = useNavigate();

  const loadAttendees = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAttendees({ search, status, page, limit: 15 });
      setAttendees(res.data.data);
      setTotalPages(res.data.pagination.totalPages || 1);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [search, status, page]);

  useEffect(() => {
    const timeout = setTimeout(loadAttendees, 300); // debounce search
    return () => clearTimeout(timeout);
  }, [loadAttendees]);

  async function handleRegenerateQR(id) {
    setActionMessage("Regenerating QR code...");
    try {
      await generateQR(id);
      setActionMessage("QR code regenerated.");
      loadAttendees();
    } catch (err) {
      setActionMessage(err.response?.data?.message || "Failed to regenerate QR.");
    }
  }

  async function handleQuickCheckin(registrationId) {
    setActionMessage("Checking in...");
    try {
      const res = await manualCheckin(registrationId);
      setActionMessage(res.data.message);
      loadAttendees();
    } catch (err) {
      setActionMessage(err.response?.data?.message || "Check-in failed.");
    }
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 py-8">
        <button
          onClick={() => navigate("/dashboard")}
          className="flex items-center gap-1 text-sm text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft size={16} /> Back to Dashboard
        </button>

        <h1 className="text-2xl font-bold text-gray-900 mb-6">Attendees</h1>

        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => {
                setPage(1);
                setSearch(e.target.value);
              }}
              placeholder="Search by name, email, or registration ID..."
              className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand"
            />
          </div>
          <select
            value={status}
            onChange={(e) => {
              setPage(1);
              setStatus(e.target.value);
            }}
            className="border border-gray-300 rounded-lg text-sm px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand"
          >
            <option value="">All statuses</option>
            <option value="checked-in">Checked In</option>
            <option value="not-checked-in">Not Checked In</option>
          </select>
        </div>

        {actionMessage && (
          <div className="mb-4 text-sm bg-blue-50 border border-blue-200 text-blue-800 px-4 py-2 rounded-lg">
            {actionMessage}
          </div>
        )}

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-600 text-left">
              <tr>
                <th className="px-4 py-3">Reg. ID</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-gray-400">
                    Loading...
                  </td>
                </tr>
              ) : attendees.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-gray-400">
                    No attendees found.
                  </td>
                </tr>
              ) : (
                attendees.map((a) => (
                  <tr key={a.id} className="border-t border-gray-100">
                    <td className="px-4 py-3 font-medium text-gray-800">{a.registration_id}</td>
                    <td className="px-4 py-3">{a.fullname}</td>
                    <td className="px-4 py-3 text-gray-600">{a.email}</td>
                    <td className="px-4 py-3">
                      {a.checked_in ? (
                        <span className="inline-flex items-center gap-1 text-green-700 bg-green-50 px-2 py-0.5 rounded-full text-xs font-medium">
                          <CheckCircle2 size={12} /> Checked In
                        </span>
                      ) : (
                        <span className="inline-flex items-center text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full text-xs font-medium">
                          Not Checked In
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        {!a.checked_in && (
                          <button
                            onClick={() => handleQuickCheckin(a.registration_id)}
                            className="text-xs bg-green-600 hover:bg-green-700 text-white px-2.5 py-1 rounded-md"
                          >
                            Check In
                          </button>
                        )}
                        <button
                          onClick={() => navigate(`/attendees/${a.id}`)}
                          title="View"
                          className="p-1.5 rounded-md hover:bg-gray-100"
                        >
                          <Eye size={16} className="text-gray-600" />
                        </button>
                        <button
                          onClick={() => handleRegenerateQR(a.id)}
                          title="Regenerate QR"
                          className="p-1.5 rounded-md hover:bg-gray-100"
                        >
                          <RefreshCw size={16} className="text-gray-600" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between mt-4">
          <button
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="text-sm px-3 py-1.5 rounded-md border border-gray-300 disabled:opacity-40"
          >
            Previous
          </button>
          <span className="text-sm text-gray-500">
            Page {page} of {totalPages}
          </span>
          <button
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="text-sm px-3 py-1.5 rounded-md border border-gray-300 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
