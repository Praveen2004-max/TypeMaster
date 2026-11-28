import { Navigate, Outlet } from "react-router-dom";

function AdminRoute() {
  const token =
    localStorage.getItem("token") ||
    sessionStorage.getItem("token");

  let user = null;

  try {
    user = JSON.parse(
      localStorage.getItem("typemaster_current_user")
    );
  } catch (error) {
    user = null;
  }

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== "admin") {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}

export default AdminRoute;