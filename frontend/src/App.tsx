import { lazy, Suspense, useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import ScrollToTop from "@/components/ScrollToTop";
import { initAnalytics, trackPageView } from "@/lib/analytics";
import Index from "./pages/Index";
import ChatWidget from "@/components/ChatWidget";

// Lazy-load secondary public pages so homepage stays lean
const About = lazy(() => import("./pages/About"));
const Services = lazy(() => import("./pages/Services"));
const Gallery = lazy(() => import("./pages/Gallery"));
const Contact = lazy(() => import("./pages/Contact"));
const Terms = lazy(() => import("./pages/Terms"));
const RegionalLandingPage = lazy(() => import("./pages/RegionalLandingPage"));
const HoustonTexas = lazy(() => import("./pages/HoustonTexas"));
const DallasFortWorth = lazy(() => import("./pages/DallasFortWorth"));
const Blog = lazy(() => import("./pages/Blog"));
const BlogPost = lazy(() => import("./pages/BlogPost"));
const NotFound = lazy(() => import("./pages/NotFound"));


// Lazy-load admin pages (AdminLayout & AuthGuard stay mounted so sidebar never reloads)
const AuthGuard = lazy(() => import("@/components/auth/AuthGuard").then((module) => ({ default: module.default })));
const RoleGuard = lazy(() => import("@/components/auth/AuthGuard").then((module) => ({ default: module.RoleGuard })));
const AdminLayout = lazy(() => import("./components/admin/AdminLayout"));
const AdminLogin = lazy(() => import("./pages/admin/AdminLogin"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const BillingPage = lazy(() => import("./pages/admin/BillingPage"));
const PartiesPage = lazy(() => import("./pages/admin/PartiesPage"));
const WorkersPage = lazy(() => import("./pages/admin/WorkersPage"));
const InventoryManagement = lazy(() => import("./pages/admin/InventoryManagement"));
const InquiryManagement = lazy(() => import("./pages/admin/InquiryManagement"));
const Reports = lazy(() => import("./pages/admin/Reports"));
const CompanyProfile = lazy(() => import("./pages/admin/CompanyProfile"));
const BlogPage = lazy(() => import("./pages/admin/BlogPage"));

const RouteFallback = () => (
  <div className="min-h-[60vh] flex items-center justify-center bg-background">
    <div className="w-8 h-8 rounded-full border-2 border-primary/25 border-t-primary animate-spin" />
  </div>
);

const queryClient = new QueryClient();

const PublicChatWidget = () => {
  const location = useLocation();
  if (location.pathname.startsWith("/admin")) return null;
  return <ChatWidget />;
};

const RouteTracker = () => {
  const location = useLocation();
  useEffect(() => {
    initAnalytics();
  }, []);
  useEffect(() => {
    const isAdmin = location.pathname.startsWith("/admin");
    if (isAdmin) {
      document.documentElement.dataset.adminUi = "true";
      return;
    }
    delete document.documentElement.dataset.adminUi;
    const fullPath = `${location.pathname}${location.search}`;
    // Wait a frame so route <SEO> updates document.title before logging page_view
    const rafId = window.requestAnimationFrame(() => {
      window.setTimeout(() => {
        trackPageView(fullPath, document.title);
      }, 0);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [location.pathname, location.search]);
  return null;
};

const App = () => (
  <MotionConfig reducedMotion="user">
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <ScrollToTop />
          <RouteTracker />
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              {/* Public routes */}
              <Route path="/admin" element={<AdminLogin />} />
              {/* Protected admin routes (all nested under /admin/*) */}
              <Route
                path="/admin/*"
                element={
                  <AuthGuard>
                    <AdminLayout />
                  </AuthGuard>
                }
              >
                <Route
                  path="dashboard"
                  element={
                    <RoleGuard allowedRoles={["owner"]}>
                      <AdminDashboard />
                    </RoleGuard>
                  }
                />
                <Route path="invoices" element={<BillingPage />} />
                <Route path="clients" element={<PartiesPage mode="client" />} />
                <Route path="customers" element={<PartiesPage mode="client" />} />
                <Route path="vendors" element={<PartiesPage mode="vendor" />} />
                <Route
                  path="workers"
                  element={
                    <RoleGuard allowedRoles={["owner"]}>
                      <WorkersPage />
                    </RoleGuard>
                  }
                />
                <Route
                  path="inventory"
                  element={
                    <RoleGuard allowedRoles={["owner"]}>
                      <InventoryManagement />
                    </RoleGuard>
                  }
                />
                <Route
                  path="inquiries"
                  element={
                    <RoleGuard allowedRoles={["owner"]}>
                      <InquiryManagement />
                    </RoleGuard>
                  }
                />
                <Route
                  path="blog"
                  element={
                    <RoleGuard allowedRoles={["owner"]}>
                      <BlogPage />
                    </RoleGuard>
                  }
                />
                <Route path="reports" element={<Reports />} />
                <Route
                  path="profile"
                  element={
                    <RoleGuard allowedRoles={["owner"]}>
                      <CompanyProfile />
                    </RoleGuard>
                  }
                />
                <Route
                  path="company"
                  element={
                    <RoleGuard allowedRoles={["owner"]}>
                      <CompanyProfile />
                    </RoleGuard>
                  }
                />
              </Route>
              {/* Other public routes */}
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/" element={<Index />} />
              <Route path="/services" element={<Services />} />
              <Route path="/india" element={<RegionalLandingPage market="india" />} />
              <Route path="/india/ahmedabad" element={<RegionalLandingPage market="ahmedabad" />} />
              <Route path="/usa" element={<RegionalLandingPage market="usa" />} />
              <Route path="/gallery" element={<Gallery />} />
              <Route path="/houston-texas-steel-fabrication" element={<HoustonTexas />} />
              <Route path="/dallas-fort-worth-steel-fabrication" element={<DallasFortWorth />} />
              <Route path="/blog" element={<Blog />} />
              <Route path="/blog/:slug" element={<BlogPost />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="/privacy" element={<Terms />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
          <PublicChatWidget />
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </MotionConfig>
);

export default App;
