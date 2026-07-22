import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Mail, Loader2, CheckCircle2, AlertTriangle } from "lucide-react";
import Navbar from "../components/Navbar";
import { sendEmails } from "../api/endpoints";

export default function SendEmails() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const navigate = useNavigate();

  async function handleSendAll() {
    setConfirmOpen(false);
    setLoading(true);
    setResult(null);
    try {
      const res = await sendEmails();
      setResult(res.data);
    } catch (err) {
      setResult({
        message: err.response?.data?.message || "Failed to send emails.",
        sent: 0,
        failed: []
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-xl mx-auto px-4 py-8">
        <button
          onClick={() => navigate("/dashboard")}
          className="flex items-center gap-1 text-sm text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft size={16} /> Back to Dashboard
        </button>

        <h1 className="text-2xl font-bold text-gray-900 mb-2">Send Emails</h1>
        <p className="text-sm text-gray-500 mb-6">
          This sends the "Your Opportunity Connect 2026 Digital Pass" email — with the
          attendee's QR code and event details — to every attendee who hasn't received one
          yet. QR codes are generated automatically for anyone missing one.
        </p>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          {!confirmOpen ? (
            <button
              onClick={() => setConfirmOpen(true)}
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-brand hover:bg-brand-light text-white font-medium py-2.5 rounded-lg transition disabled:opacity-60"
            >
              {loading ? <Loader2 size={18} className="animate-spin" /> : <Mail size={18} />}
              {loading ? "Sending..." : "Send All Emails"}
            </button>
          ) : (
            <div className="text-center">
              <AlertTriangle className="mx-auto text-amber-500 mb-2" size={28} />
              <p className="text-sm text-gray-700 mb-4">
                This will email every attendee who hasn't already received their pass. Continue?
              </p>
              <div className="flex gap-2 justify-center">
                <button
                  onClick={() => setConfirmOpen(false)}
                  className="px-4 py-2 rounded-lg border border-gray-300 text-sm"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSendAll}
                  className="px-4 py-2 rounded-lg bg-brand text-white text-sm font-medium"
                >
                  Yes, Send Emails
                </button>
              </div>
            </div>
          )}

          {result && (
            <div className="mt-5 text-sm bg-gray-50 border border-gray-200 rounded-lg p-4">
              <div className="flex items-center gap-2 font-medium text-gray-800 mb-2">
                <CheckCircle2 size={16} className="text-green-600" />
                {result.message}
              </div>
              {result.failed && result.failed.length > 0 && (
                <div className="mt-2">
                  <p className="text-red-600 font-medium mb-1">Failed:</p>
                  <ul className="list-disc list-inside text-red-600 text-xs space-y-0.5">
                    {result.failed.map((f) => (
                      <li key={f.email}>{f.email} — {f.reason}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
