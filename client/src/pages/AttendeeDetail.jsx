import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Download, CheckCircle2, XCircle } from "lucide-react";
import Navbar from "../components/Navbar";
import { getAttendee } from "../api/endpoints";

const QR_BASE_URL = import.meta.env.VITE_QR_BASE_URL || "http://localhost:5000/qr";

export default function AttendeeDetail() {
  const { id } = useParams();
  const [attendee, setAttendee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const passRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    async function load() {
      try {
        const res = await getAttendee(id);
        setAttendee(res.data.data);
      } catch (err) {
        setError(err.response?.data?.message || "Attendee not found.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  // Downloads the pass card as a PNG by drawing it onto a canvas.
  async function handleDownload() {
    if (!attendee) return;

    const canvas = document.createElement("canvas");
    const width = 480;
    const height = 640;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");

    // Background
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);

    // Header
    ctx.fillStyle = "#111827";
    ctx.fillRect(0, 0, width, 90);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 20px Arial";
    ctx.textAlign = "center";
    ctx.fillText("SEEKLINK FOUNDATION", width / 2, 40);
    ctx.font = "12px Arial";
    ctx.fillStyle = "#9ca3af";
    ctx.fillText("Opportunity Connect 2026", width / 2, 62);

    // Name & Reg ID
    ctx.fillStyle = "#111827";
    ctx.font = "bold 22px Arial";
    ctx.fillText(attendee.fullname, width / 2, 140);
    ctx.font = "14px Arial";
    ctx.fillStyle = "#6b7280";
    ctx.fillText(attendee.registration_id, width / 2, 165);

    // QR code
    const qrImg = new Image();
    qrImg.crossOrigin = "anonymous";
    qrImg.src = `${QR_BASE_URL}/${attendee.qr_token}.png`;

    await new Promise((resolve) => {
      qrImg.onload = resolve;
      qrImg.onerror = resolve;
    });

    try {
      ctx.drawImage(qrImg, (width - 220) / 2, 190, 220, 220);
    } catch (e) {
      // If the QR image can't be drawn (not generated yet), skip it silently.
    }

    // Event details
    ctx.textAlign = "left";
    ctx.font = "13px Arial";
    ctx.fillStyle = "#6b7280";
    ctx.fillText("Date", 60, 460);
    ctx.fillStyle = "#111827";
    ctx.font = "bold 13px Arial";
    ctx.fillText("Saturday, 25 July 2026", 60, 480);

    ctx.fillStyle = "#6b7280";
    ctx.font = "13px Arial";
    ctx.fillText("Venue", 60, 515);
    ctx.fillStyle = "#111827";
    ctx.font = "bold 13px Arial";
    const venueLines = [
      "1 Red Cross Crescent,",
      "off Ikpokpan Road,",
      "opposite SIO Events Centre,",
      "Benin City."
    ];
    venueLines.forEach((line, i) => {
      ctx.fillText(line, 60, 535 + i * 18);
    });

    const link = document.createElement("a");
    link.download = `${attendee.registration_id}-pass.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-xl mx-auto px-4 py-8">
        <button
          onClick={() => navigate("/attendees")}
          className="flex items-center gap-1 text-sm text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft size={16} /> Back to Attendees
        </button>

        {loading && <p className="text-gray-500 text-sm">Loading...</p>}
        {error && <p className="text-red-600 text-sm">{error}</p>}

        {attendee && (
          <div
            ref={passRef}
            className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden"
          >
            <div className="bg-brand text-white text-center py-6">
              <h2 className="font-bold text-lg">SEEKLINK FOUNDATION</h2>
              <p className="text-xs text-gray-300 mt-1">Opportunity Connect 2026</p>
            </div>

            <div className="text-center py-6 px-6">
              <h3 className="text-xl font-bold text-gray-900">{attendee.fullname}</h3>
              <p className="text-sm text-gray-500 mb-4">{attendee.registration_id}</p>

              <img
                src={`${QR_BASE_URL}/${attendee.qr_token}.png`}
                alt="QR Code"
                className="w-52 h-52 mx-auto border border-gray-100 rounded-lg"
                onError={(e) => {
                  e.target.style.display = "none";
                }}
              />

              <div className="mt-5 flex items-center justify-center gap-2 text-sm">
                {attendee.checked_in ? (
                  <span className="inline-flex items-center gap-1 text-green-700 bg-green-50 px-3 py-1 rounded-full font-medium">
                    <CheckCircle2 size={14} /> Checked In
                    {attendee.checked_in_time && ` at ${attendee.checked_in_time}`}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-gray-500 bg-gray-100 px-3 py-1 rounded-full font-medium">
                    <XCircle size={14} /> Not Checked In
                  </span>
                )}
              </div>
            </div>

            <div className="bg-gray-50 border-t border-gray-100 px-6 py-4 text-sm">
              <div className="flex justify-between mb-1">
                <span className="text-gray-500">Date</span>
                <span className="font-medium text-gray-800">Saturday, 25 July 2026</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Venue</span>
                <span className="font-medium text-gray-800 text-right max-w-[240px]">
                  1 Red Cross Crescent, off Ikpokpan Road, opposite SIO Events Centre, Benin
                  City.
                </span>
              </div>
            </div>

            <div className="p-4">
              <button
                onClick={handleDownload}
                className="w-full flex items-center justify-center gap-2 bg-brand hover:bg-brand-light text-white font-medium py-2.5 rounded-lg transition"
              >
                <Download size={18} /> Download Pass
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
