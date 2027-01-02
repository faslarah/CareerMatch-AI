import { Bookmark, BriefcaseBusiness, Bot, ChevronDown, Compass, LayoutDashboard, LogOut, Settings, Upload } from "lucide-react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";

const links = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { to: "/search", label: "Find jobs", icon: Compass },
  { to: "/recommendations", label: "For you", icon: BriefcaseBusiness },
  { to: "/resume", label: "Resume analysis", icon: Upload },
  { to: "/saved-jobs", label: "Saved jobs", icon: Bookmark },
  { to: "/assistant", label: "Career assistant", icon: Bot },
  { to: "/profile", label: "Profile", icon: Settings },
];

export default function AppShell({ user, onLogout, onProfileUpdate }) {
  const navigate = useNavigate();
  const location = useLocation();
  const jobsWorkspace = location.pathname === "/search" || location.pathname === "/recommendations" || location.pathname.startsWith("/jobs/");
  const profileWorkspace = location.pathname === "/profile";
  const navLinks = user?.is_staff ? [...links, { to: "/post-job", label: "Post a job", icon: BriefcaseBusiness }] : links;
  return (
    <div className={`app-shell dark-workspace ${jobsWorkspace ? "jobs-workspace" : ""} ${profileWorkspace ? "profile-workspace" : ""}`}>
      <aside className="sidebar">
        <NavLink to="/" className="brand"><span className="brand-mark">C</span><span>CareerMatch<span className="brand-ai"> AI</span></span></NavLink>
        <p className="nav-caption">WORKSPACE</p>
        <nav className="side-nav" aria-label="Primary navigation">
          {navLinks.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
              <Icon size={18} strokeWidth={1.8} /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="user-mini">
            <div className="avatar" aria-hidden="true">{(user?.first_name || user?.username || "U").slice(0, 1).toUpperCase()}</div>
            <div className="user-mini-copy"><strong>{user?.first_name || user?.username || "Candidate"}</strong><span>Candidate account</span></div>
            <button className="icon-button" title="Sign out" onClick={() => { onLogout(); navigate("/"); }}><LogOut size={16} /></button>
          </div>
        </div>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb">Career workspace <ChevronDown size={14} /></div>
          <div className="topbar-user"><span>{user?.email || user?.username}</span><div className="avatar small">{(user?.first_name || user?.username || "U").slice(0, 1).toUpperCase()}</div><button className="icon-button mobile-logout" title="Sign out" onClick={onLogout}><LogOut size={16} /></button></div>
        </header>
        <div className="page-content"><Outlet context={{ onProfileUpdate }} /></div>
      </main>
    </div>
  );
}
