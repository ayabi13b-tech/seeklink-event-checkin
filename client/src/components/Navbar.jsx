import { useNavigate, Link, useLocation } from "react-router-dom";
import { LogOut, LayoutDashboard } from "lucide-react";

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  function handleLogout() {
    localStorage.removeItem("oc2026_token");
    localStorage.removeItem("oc2026_admin");
    navigate("/login");
  }

  const adminRaw = localStorage.getItem("oc2026_admin");
  const admin = adminRaw ? JSON.parse(adminRaw) : null;

  return (
    <nav className="bg-brand text-white px-6 py-4 flex items-center justify-between shadow-md">
      <Link to="/dashboard" className="flex items-center gap-2 font-bold text-lg">
        <LayoutDashboard size={22} />
        <span>Opportunity Connect 2026</span>
      </Link>

      <div className="flex items-center gap-4">
        {admin && (
          <span className="text-sm text-gray-300 hidden sm:inline">
            {admin.username}
          </span>
        )}
        {location.pathname !== "/login" && (
          <button
            onClick={handleLogout}
            className="flex items-center gap-1 bg-red-600 hover:bg-red-700 transition px-3 py-1.5 rounded-md text-sm font-medium"
          >
            <LogOut size={16} />
            Logout
          </button>
        )}
      </div>
    </nav>
  );
}
