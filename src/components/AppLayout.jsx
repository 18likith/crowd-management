
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import Header from "./Header";
import "../styles/layout.css";

function AppLayout() {
  const location = useLocation();

  const title =
    location.pathname === "/crowd-entries"
      ? "Crowd Management"
      : "Crowd Management";

  return (
    <div className="app-layout">
      <Sidebar />

      <div className="main-content">
        <Header title={title} />

        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AppLayout;
