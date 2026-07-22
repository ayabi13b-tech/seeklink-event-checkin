import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { UploadCloud, ArrowLeft, Loader2, CheckCircle2 } from "lucide-react";
import Navbar from "../components/Navbar";
import { uploadExcel } from "../api/endpoints";

export default function UploadExcel() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  function handleFileChange(e) {
    setError("");
    setResult(null);
    setFile(e.target.files[0] || null);
  }

  async function handleUpload() {
    if (!file) {
      setError("Please select an Excel (.xlsx) file first.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const res = await uploadExcel(file, (evt) => {
        setProgress(Math.round((evt.loaded * 100) / evt.total));
      });
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Upload failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 py-8">
        <button
          onClick={() => navigate("/dashboard")}
          className="flex items-center gap-1 text-sm text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft size={16} /> Back to Dashboard
        </button>

        <h1 className="text-2xl font-bold text-gray-900 mb-2">Upload Excel</h1>
        <p className="text-sm text-gray-500 mb-6">
          Upload the .xlsx file exported from Google Forms. Expected columns: Full Name,
          Email, Phone Number, Gender (optional), Institution (optional).
        </p>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-xl py-10 cursor-pointer hover:border-brand transition">
            <UploadCloud size={32} className="text-gray-400 mb-2" />
            <span className="text-sm text-gray-600">
              {file ? file.name : "Click to select an .xlsx file"}
            </span>
            <input
              type="file"
              accept=".xlsx,.xls"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>

          {loading && (
            <div className="mt-4">
              <div className="w-full bg-gray-100 rounded-full h-2">
                <div
                  className="bg-brand h-2 rounded-full transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">{progress}% uploaded</p>
            </div>
          )}

          {error && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2 mt-4">
              {error}
            </p>
          )}

          {result && (
            <div className="mt-4 text-sm bg-green-50 border border-green-200 text-green-800 rounded-md px-4 py-3">
              <div className="flex items-center gap-2 font-medium mb-1">
                <CheckCircle2 size={16} /> Import complete
              </div>
              <p>Imported: {result.imported}</p>
              <p>Skipped (duplicate email): {result.skippedDuplicateCount}</p>
              <p>Skipped (missing name/email): {result.skippedInvalidCount}</p>
            </div>
          )}

          <button
            onClick={handleUpload}
            disabled={loading}
            className="w-full mt-5 flex items-center justify-center gap-2 bg-brand hover:bg-brand-light text-white font-medium py-2.5 rounded-lg transition disabled:opacity-60"
          >
            {loading && <Loader2 size={18} className="animate-spin" />}
            {loading ? "Uploading..." : "Upload & Import"}
          </button>
        </div>
      </div>
    </div>
  );
}
