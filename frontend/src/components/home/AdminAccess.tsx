import { Link } from "react-router-dom";
import { Lock } from "lucide-react";

const AdminAccess = () => (
  <div className="py-5 bg-[#0F172A] border-t border-white/10">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-end">
      <Link
        to="/admin"
        className="inline-flex items-center gap-1.5 text-xs text-[#94A3B8] hover:text-white transition-colors"
      >
        <Lock className="h-3.5 w-3.5" />
        Admin Login
      </Link>
    </div>
  </div>
);

export default AdminAccess;
