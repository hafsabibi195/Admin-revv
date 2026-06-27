import { Outlet, NavLink, useNavigate } from "react-router-dom";

const navItems = [
  { to: "/", label: "Dashboard", icon: "ti-layout-dashboard", exact: true },
  { to: "/users", label: "Users", icon: "ti-users" },
  { to: "/content", label: "Content", icon: "ti-player-play" },
  { to: "/subscriptions", label: "Subscriptions", icon: "ti-star" },
  { to: "/reports", label: "Reports", icon: "ti-flag" },
];

export default function Layout() {
  const admin = { email: "admin@revv.app", name: "Admin" };
  const logout = () => {};
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <div className="admin-layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-icon">⚡</div>
          <div>
            <div className="logo-name">REVV</div>
            <div className="logo-sub">Admin panel</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section">Overview</div>
          <NavLink to="/" end className={({ isActive }) => "nav-link" + (isActive ? " active" : "")}>
            <i className="ti ti-layout-dashboard" /> Dashboard
          </NavLink>
          <NavLink to="/users" className={({ isActive }) => "nav-link" + (isActive ? " active" : "")}>
            <i className="ti ti-users" /> Users
          </NavLink>

          <div className="nav-section">Content</div>
          <NavLink to="/content" className={({ isActive }) => "nav-link" + (isActive ? " active" : "")}>
            <i className="ti ti-player-play" /> Content
          </NavLink>

          <div className="nav-section">Revenue</div>
          <NavLink to="/subscriptions" className={({ isActive }) => "nav-link" + (isActive ? " active" : "")}>
            <i className="ti ti-star" /> Subscriptions
          </NavLink>
          <NavLink to="/reports" className={({ isActive }) => "nav-link" + (isActive ? " active" : "")}>
            <i className="ti ti-flag" /> Reports
          </NavLink>
        </nav>

        <div className="sidebar-bottom">
          <div className="admin-info">
            <div className="admin-av">
              {admin?.email?.[0]?.toUpperCase() || "A"}
            </div>
            <div>
              <div className="admin-name">{admin?.name || "Admin"}</div>
              <div className="admin-role">{admin?.email}</div>
            </div>
          </div>
          <button className="logout-btn" onClick={handleLogout}>
            <i className="ti ti-logout" /> Sign out
          </button>
        </div>
      </aside>

      <div className="main-content">
        <div className="topbar">
          <div style={{ fontSize: 14, fontWeight: 500, color: "var(--color-text-primary)" }}>
            REVV Admin
          </div>
          <div className="topbar-right">
            <span className="alert-badge">
              <i className="ti ti-bell" style={{ fontSize: 12 }} /> Alerts
            </span>
          </div>
        </div>
        <div className="page-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}