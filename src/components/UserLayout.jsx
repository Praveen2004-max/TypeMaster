
import { useState } from "react";
import { NavLink, Outlet, Link } from "react-router-dom";
import {
  LayoutDashboard,
  UserRound,
  History,
  Trophy,
  Settings,
  Keyboard,
  Menu,
  X,
  LogOut,
  Home,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

function UserLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const navItems = [
    { name: "Overview", path: "/dashboard", icon: LayoutDashboard },
    { name: "My Profile", path: "/profile", icon: UserRound },
    { name: "Typing History", path: "/history", icon: History },
    { name: "Achievements", path: "/achievements", icon: Trophy },
    { name: "Settings", path: "/settings", icon: Settings },
  ];

  const handleLogout = () => {
    // Remove authentication token
    localStorage.removeItem("token");
    sessionStorage.removeItem("token");

    // Remove logged-in user data
    localStorage.removeItem("typemaster_current_user");

    // Redirect to login page
    window.location.href = "/login";
  };

  return (
    <div className="min-h-screen bg-[#09090f] text-white">

      {/* Mobile Header */}
      <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-white/10 bg-[#11111b] px-4 lg:hidden">
        <Link to="/" className="flex items-center gap-2 font-bold text-xl">
          <Keyboard className="text-purple-400" />
          TypeMaster
        </Link>

        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="rounded-lg p-2 hover:bg-white/10"
          aria-label="Toggle sidebar"
        >
          {sidebarOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </header>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <button
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed bottom-0 left-0 top-0 z-50 flex flex-col border-r border-white/10 bg-[#11111b] transition-all duration-300
        ${collapsed ? "w-20" : "w-64"}
        ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0`}
      >
        {/* Logo */}
        <div className="flex h-20 items-center justify-between border-b border-white/10 px-5">
          <Link to="/" className="flex items-center gap-3 overflow-hidden">
            <div className="rounded-xl bg-purple-600 p-2">
              <Keyboard size={23} />
            </div>

            {!collapsed && (
              <span className="whitespace-nowrap text-xl font-bold">
                Type<span className="text-purple-400">Master</span>
              </span>
            )}
          </Link>

          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden rounded-lg p-2 text-gray-400 hover:bg-white/10 hover:text-white lg:block"
            aria-label="Collapse sidebar"
          >
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>

          <button
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-2 text-gray-400 hover:bg-white/10 lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-3 py-6">
          <p className={`mb-4 px-3 text-xs font-semibold uppercase tracking-widest text-gray-500 ${collapsed ? "text-center" : ""}`}>
            {!collapsed ? "My Workspace" : "Menu"}
          </p>

          <nav className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/dashboard"}
                  onClick={() => setSidebarOpen(false)}
                  title={collapsed ? item.name : ""}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                      isActive
                        ? "bg-purple-600 text-white shadow-lg shadow-purple-900/20"
                        : "text-gray-400 hover:bg-white/5 hover:text-white"
                    } ${collapsed ? "justify-center" : ""}`
                  }
                >
                  <Icon size={20} />
                  {!collapsed && <span>{item.name}</span>}
                </NavLink>
              );
            })}
          </nav>

          <div className="my-6 border-t border-white/10" />

          <NavLink
            to="/typing-test"
            onClick={() => setSidebarOpen(false)}
            title={collapsed ? "Start Typing" : ""}
            className={`flex items-center gap-3 rounded-xl bg-purple-500/10 px-3 py-3 text-sm font-semibold text-purple-400 transition hover:bg-purple-500/20 ${collapsed ? "justify-center" : ""}`}
          >
            <Keyboard size={20} />
            {!collapsed && <span>Start Typing</span>}
          </NavLink>
        </div>

        {/* Bottom Links */}
        <div className="border-t border-white/10 p-3">
          <Link
            to="/"
            className={`mb-2 flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-gray-400 hover:bg-white/5 hover:text-white ${collapsed ? "justify-center" : ""}`}
          >
            <Home size={20} />
            {!collapsed && "Back to Website"}
          </Link>

          <button
            onClick={handleLogout}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-red-400 transition hover:bg-red-500/10 ${collapsed ? "justify-center" : ""}`}
          >
            <LogOut size={20} />
            {!collapsed && "Logout"}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className={`min-h-screen transition-all duration-300 ${collapsed ? "lg:ml-20" : "lg:ml-64"}`}>
        <div className="min-h-[calc(100vh-64px)]">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default UserLayout;
