import { useCallback, useEffect, useState } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import AppShell from "./components/AppShell";
import api from "./services/api";
import LandingPage from "./pages/LandingPage";
import { ForgotPasswordPage, LoginPage, RegisterPage, ResetPasswordPage } from "./pages/AuthPages";
import DashboardPage from "./pages/DashboardPage";
import { JobDetailPage, JobSearchPage, RecommendationsPage } from "./pages/JobsPages";
import PostJobPage from "./pages/PostJobPage";
import ResumePage from "./pages/ResumePage";
import SavedJobsPage from "./pages/SavedJobsPage";
import AssistantPage from "./pages/AssistantPage";
import ProfilePage from "./pages/ProfilePage";

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const location = useLocation();
  const loadUser = useCallback(async () => {
    if (!localStorage.getItem("accessToken")) { setUser(null); setChecking(false); return; }
    try { const { data } = await api.get("/accounts/profile/"); setUser(data); }
    catch { setUser(null); localStorage.removeItem("accessToken"); localStorage.removeItem("refreshToken"); }
    finally { setChecking(false); }
  }, []);
  useEffect(() => { loadUser(); }, [loadUser]);
  useEffect(() => {
    const expire = () => setUser(null);
    window.addEventListener("auth-expired", expire);
    return () => window.removeEventListener("auth-expired", expire);
  }, []);
  useEffect(() => { window.scrollTo(0, 0); }, [location.pathname]);
  const logout = () => { localStorage.removeItem("accessToken"); localStorage.removeItem("refreshToken"); setUser(null); };
  if (checking) return <div className="app-loading"><span className="brand-mark">C</span><span>CareerMatch AI</span></div>;
  return <Routes>
    <Route path="/" element={<LandingPage user={user} />} />
    <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <LoginPage onLogin={loadUser} />} />
    <Route path="/register" element={user ? <Navigate to="/dashboard" replace /> : <RegisterPage onLogin={loadUser} />} />
    <Route path="/forgot-password" element={<ForgotPasswordPage />} />
    <Route path="/reset-password" element={<ResetPasswordPage />} />
    <Route element={user ? <AppShell user={user} onLogout={logout} onProfileUpdate={setUser} /> : <Navigate to="/login" replace />}>
      <Route path="dashboard" element={<DashboardPage />} />
      <Route path="search" element={<JobSearchPage />} />
      <Route path="recommendations" element={<RecommendationsPage />} />
      <Route path="jobs/:id" element={<JobDetailPage />} />
      <Route path="resume" element={<ResumePage />} />
      <Route path="assistant" element={<AssistantPage />} />
      <Route path="profile" element={<ProfilePage />} />
      <Route path="saved-jobs" element={<SavedJobsPage />} />
      <Route path="post-job" element={user?.is_staff ? <PostJobPage /> : <Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Route>
  </Routes>;
}
