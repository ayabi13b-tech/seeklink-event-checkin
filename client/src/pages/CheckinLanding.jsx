import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { CheckCircle2, Clock, AlertCircle, Loader2 } from "lucide-react";
import { scannerCheckin } from "../api/endpoints";

// This is the page a QR code actually opens when scanned with a
// normal phone camera app: {APP_BASE_URL}/checkin/{token}.
// It automatically submits the token to the backend and shows the
// result — no login required, so it works for anyone at the door.
export default function CheckinLanding() {
  const { token } = useParams();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function run() {
      try {
        const res = await scannerCheckin(token);
        setResult(res.data);
      } catch (err) {
        setResult(
          err.response?.data || { status: "invalid", message: "Invalid QR code." }
        );
      } finally {
        setLoading(false);
      }
    }
    run();
  }, [token]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900 px-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-8 text-center">
        <h1 className="font-bold text-gray-900 mb-1">SEEKLINK FOUNDATION</h1>
        <p className="text-xs text-gray-500 mb-6">Opportunity Connect 2026</p>

        {loading && (
          <div className="flex flex-col items-center gap-2 py-6">
            <Loader2 className="animate-spin text-brand" size={28} />
            <p className="text-sm text-gray-500">Verifying your pass...</p>
          </div>
        )}

        {!loading && result && (
          <div>
            {result.status === "success" && (
              <CheckCircle2 className="mx-auto text-green-600 mb-3" size={48} />
            )}
            {result.status === "already-checked-in" && (
              <Clock className="mx-auto text-amber-600 mb-3" size={48} />
            )}
            {result.status !== "success" && result.status !== "already-checked-in" && (
              <AlertCircle className="mx-auto text-red-600 mb-3" size={48} />
            )}

            <p className="font-semibold text-gray-900 mb-1">{result.message}</p>

            {result.attendee && (
              <div className="text-sm text-gray-600 mt-3 space-y-1">
                <p>{result.attendee.fullname}</p>
                <p className="font-medium">{result.attendee.registrationId}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
