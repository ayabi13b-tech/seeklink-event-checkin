import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Html5Qrcode } from "html5-qrcode";
import { ArrowLeft, CheckCircle2, AlertCircle, Clock, Search } from "lucide-react";
import Navbar from "../components/Navbar";
import { scannerCheckin, manualCheckin } from "../api/endpoints";

const SCANNER_ELEMENT_ID = "qr-reader";

export default function Scanner() {
  const scannerRef = useRef(null);
  const [result, setResult] = useState(null); // { status, message, attendee }
  const [scanning, setScanning] = useState(false);
  const [manualQuery, setManualQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const scanner = new Html5Qrcode(SCANNER_ELEMENT_ID);
    scannerRef.current = scanner;

    scanner
      .start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        onScanSuccess,
        () => {} // ignore per-frame scan failures
      )
      .then(() => setScanning(true))
      .catch((err) => {
        console.error("Camera start failed:", err);
      });

    return () => {
      if (scannerRef.current && scannerRef.current.isScanning) {
        scannerRef.current.stop().catch(() => {});
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function onScanSuccess(decodedText) {
    if (busy) return;

    // decodedText will be like "http://localhost:5173/checkin/<uuid>"
    // Extract just the UUID token from the end of the URL.
    const token = decodedText.split("/checkin/")[1] || decodedText;

    setBusy(true);
    try {
      const res = await scannerCheckin(token.trim());
      setResult(res.data);
    } catch (err) {
      setResult(
        err.response?.data || {
          status: "invalid",
          message: "Could not verify this QR code."
        }
      );
    } finally {
      setTimeout(() => setBusy(false), 2000); // brief cooldown before next scan
    }
  }

  async function handleManualCheckin(e) {
    e.preventDefault();
    if (!manualQuery.trim()) return;

    setBusy(true);
    try {
      const res = await manualCheckin(manualQuery.trim());
      setResult(res.data);
      setManualQuery("");
    } catch (err) {
      setResult(
        err.response?.data || { status: "invalid", message: "Attendee not found." }
      );
    } finally {
      setBusy(false);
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

        <h1 className="text-2xl font-bold text-gray-900 mb-4">Scanner</h1>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-6">
          <div id={SCANNER_ELEMENT_ID} className="rounded-lg overflow-hidden" />
          {!scanning && (
            <p className="text-xs text-gray-400 mt-2 text-center">
              Waiting for camera permission...
            </p>
          )}
        </div>

        {result && (
          <div
            className={`rounded-xl p-5 mb-6 border ${
              result.status === "success"
                ? "bg-green-50 border-green-200"
                : result.status === "already-checked-in"
                ? "bg-amber-50 border-amber-200"
                : "bg-red-50 border-red-200"
            }`}
          >
            <div className="flex items-center gap-2 font-semibold mb-2">
              {result.status === "success" && (
                <>
                  <CheckCircle2 className="text-green-600" size={20} />
                  <span className="text-green-800">Check-in Successful</span>
                </>
              )}
              {result.status === "already-checked-in" && (
                <>
                  <Clock className="text-amber-600" size={20} />
                  <span className="text-amber-800">Already Checked In</span>
                </>
              )}
              {(result.status === "invalid" || !result.attendee) && !["success","already-checked-in"].includes(result.status) && (
                <>
                  <AlertCircle className="text-red-600" size={20} />
                  <span className="text-red-800">{result.message}</span>
                </>
              )}
            </div>

            {result.attendee && (
              <div className="text-sm text-gray-700 space-y-1">
                <p><span className="text-gray-500">Name:</span> {result.attendee.fullname}</p>
                <p><span className="text-gray-500">Registration ID:</span> {result.attendee.registrationId}</p>
                <p><span className="text-gray-500">Email:</span> {result.attendee.email}</p>
                <p><span className="text-gray-500">Time:</span> {String(result.attendee.checkedInTime)}</p>
              </div>
            )}
          </div>
        )}

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <h2 className="text-sm font-semibold text-gray-800 mb-3">
            Manual Check-in (if camera scan doesn't work)
          </h2>
          <form onSubmit={handleManualCheckin} className="flex gap-2">
            <input
              value={manualQuery}
              onChange={(e) => setManualQuery(e.target.value)}
              placeholder="Name, email, or registration ID"
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand"
            />
            <button
              type="submit"
              disabled={busy}
              className="flex items-center gap-1 bg-brand hover:bg-brand-light text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-60"
            >
              <Search size={16} /> Check In
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
