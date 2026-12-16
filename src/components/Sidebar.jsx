
import { NavLink, useNavigate } from "react-router-dom";
import { LayoutDashboard, Users, LogOut } from "lucide-react";
import "../styles/sidebar.css";
function Sidebar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login", { replace: true });
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <h2>Kloudspot</h2>
        <span>Crowd Management</span>
      </div>

      <nav className="sidebar-nav">
        <NavLink to="/dashboard" className="nav-link">
          <LayoutDashboard size={19} />
          <span>Overview</span>
        </NavLink>

        <NavLink to="/crowd-entries" className="nav-link">
          <Users size={19} />
          <span>Crowd Entries</span>
        </NavLink>
      </nav>

      <button className="logout-button" onClick={handleLogout}>
        <LogOut size={19} />
        <span>Logout</span>
      </button>
    </aside>
  );
}

export default Sidebar;
