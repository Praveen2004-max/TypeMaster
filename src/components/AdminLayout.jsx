
import { useState } from "react";
import { Outlet, NavLink, useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  Users,
  Keyboard,
  BookOpen,
  FileText,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  Globe,
  ShieldCheck,
} from "lucide-react";

function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const menuItems = [
    {
      name: "Overview",
      path: "/admin",
      icon: LayoutDashboard,
    },
    {
      name: "Manage Users",
      path: "/admin/users",
      icon: Users,
    },
    {
      name: "Typing Tests",
      path: "/admin/tests",
      icon: Keyboard,
    },
    {
      name: "Manage Lessons",
      path: "/admin/lessons",
      icon: BookOpen,
    },
    {
      name: "Paragraphs",
      path: "/admin/paragraphs",
      icon: FileText,
    },
    {
      name: "Reports",
      path: "/admin/reports",
      icon: BarChart3,
    },
    {
      name: "Settings",
      path: "/admin/settings",
      icon: Settings,
    },
  ];

  const handleLogout = () => {
    // Remove authentication token
    localStorage.removeItem("token");
    sessionStorage.removeItem("token");

    // Remove logged-in user data
    localStorage.removeItem("typemaster_current_user");

    // Redirect to login
    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#171621] text-white">

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <button
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-white/10 bg-[#242135] transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >

        {/* Logo */}
        <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">

          <NavLink to="/" className="flex items-center gap-3">
            <div className="rounded-xl bg-purple-600 p-2">
              <Keyboard size={22} />
            </div>

            <h2 className="text-xl font-bold">
              Type<span className="text-purple-400">Master</span>
            </h2>
          </NavLink>

          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden"
            aria-label="Close menu"
          >
            <X size={20} />
          </button>

        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-4 py-7">

          <p className="mb-4 px-3 text-xs font-bold uppercase tracking-widest text-gray-500">
            Administration
          </p>

          <nav className="space-y-2">

            {menuItems.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/admin"}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                      isActive
                        ? "bg-[#5c4a9b] text-white shadow-lg shadow-purple-950/30"
                        : "text-gray-400 hover:bg-white/5 hover:text-white"
                    }`
                  }
                >
                  <Icon size={19} />
                  {item.name}
                </NavLink>
              );
            })}

          </nav>

          {/* Admin Information */}
          <div className="mt-10 rounded-2xl border border-purple-500/20 bg-purple-500/10 p-4">

            <ShieldCheck size={25} className="mb-3 text-purple-400" />

            <h3 className="text-sm font-bold">
              Admin Control
            </h3>

            <p className="mt-2 text-xs leading-5 text-gray-400">
              Manage and monitor the TypeMaster platform.
            </p>

          </div>

        </div>

        {/* Bottom */}
        <div className="space-y-2 border-t border-white/10 p-4">

          <NavLink
            to="/"
            className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-gray-400 hover:bg-white/5 hover:text-white"
          >
            <Globe size={18} />
            Visit Website
          </NavLink>

          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-red-400 hover:bg-red-500/10"
          >
            <LogOut size={18} />
            Logout
          </button>

        </div>

      </aside>

      {/* Main Content */}
      <main className="min-h-screen lg:ml-64">

        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-white/10 bg-[#201e2c]/95 px-4 backdrop-blur-xl sm:px-7">

          <div className="flex items-center gap-4">

            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden"
              aria-label="Open menu"
            >
              <Menu size={22} />
            </button>

            <div>
              <h1 className="text-lg font-bold">
                Admin Panel
              </h1>

              <p className="hidden text-xs text-gray-400 sm:block">
                Manage your website
              </p>
            </div>

          </div>

          <div className="flex items-center gap-3">

            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-purple-600 font-bold">
              A
            </div>

            <div className="hidden sm:block">
              <p className="text-xs font-semibold">Administrator</p>
              <p className="text-[10px] text-gray-400">Admin Account</p>
            </div>

          </div>

        </header>

        {/* Dynamic Admin Page */}
        <div className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </div>

      </main>

    </div>
  );
}

export default AdminLayout;
