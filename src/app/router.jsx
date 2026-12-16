
import { createBrowserRouter, Navigate } from "react-router-dom";
import CrowdEntries from "../pages/CroudEntries";
import Login from "../pages/login";
import Dashboard from "../pages/Dashboard";

import ProtectedRoute from "../components/ProtectedRoute";
import AppLayout from "../components/AppLayout";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Navigate to="/dashboard" replace />,
  },
  {
    path: "/login",
    element: <Login />,
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          {
            path: "/dashboard",
            element: <Dashboard />,
          },
          {
            path: "/crowd-entries",
            element: <CrowdEntries />,
          },
        ],
      },
    ],
  },
]);

export default router;
