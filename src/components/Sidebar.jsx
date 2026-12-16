import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  LogOut,
  Menu,
} from "lucide-react";

import "../styles/sidebar.css";
import { useSiteStore } from "../store/siteStore";

function Sidebar() {
  const navigate = useNavigate();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const handleLogout = () => {
    useSiteStore.getState().resetPreferences();
    localStorage.removeItem("token");
    navigate("/login", { replace: true });
  };

  const toggleSidebar = () => {
    const nextState = !isCollapsed;
    setIsCollapsed(nextState);
  };

  return (
    <aside className={`sidebar ${isCollapsed ? "collapsed" : ""}`}>
      <div className="sidebar-brand">
        <div className="brand-logo">
          {!isCollapsed && (
            <>
              <span className="brand-mark">K</span>
              <h2>Kloudspot</h2>
            </>
          )}
        </div>

        <button
          className="sidebar-menu-button"
          onClick={toggleSidebar}
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!isCollapsed}
        >
          <Menu size={21} />
        </button>
      </div>

      <nav className="sidebar-nav">
        <NavLink
          to="/dashboard"
          className="nav-link"
          title={isCollapsed ? "Overview" : undefined}
        >
          <LayoutDashboard size={19} />
          {!isCollapsed && <span>Overview</span>}
        </NavLink>

        <NavLink
          to="/crowd-entries"
          className="nav-link"
          title={isCollapsed ? "Crowd Entries" : undefined}
        >
          <Users size={19} />
          {!isCollapsed && <span>Crowd Entries</span>}
        </NavLink>
      </nav>

      <button
        className="logout-button"
        onClick={handleLogout}
        title={isCollapsed ? "Logout" : undefined}
      >
        <LogOut size={19} />
        {!isCollapsed && <span>Logout</span>}
      </button>
    </aside>
  );
}

export default Sidebar;