import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import { ArrowLeft } from "lucide-react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F4F7FC] px-4">
      <div className="text-center p-10 bg-white border border-[#DDE5F0] rounded-3xl shadow-sm max-w-md w-full space-y-5">
        <div className="font-display text-7xl font-extrabold text-[#1558B0] tabular-nums">
          404
        </div>
        <h1 className="font-display text-2xl font-bold text-[#0F172A]">
          Page Not Found
        </h1>
        <p className="text-sm text-[#64748B]">
          Sorry, we couldn’t find the page you were looking for.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1558B0] hover:bg-[#0F448B] text-white font-bold text-sm transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
