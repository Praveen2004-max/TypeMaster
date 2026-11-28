
import { useState, useEffect } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import {
  Keyboard,
  Menu,
  X,
  Sun,
  Moon,
  Zap,
  UserRound,
  LayoutDashboard,
  History,
  Settings,
  LogOut,
  ChevronDown,
} from "lucide-react";
import NotificationBell from "./NotificationBell";

function Navbar() {
  const [mobileMenu, setMobileMenu] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  const [user, setUser] = useState(null);
  const [profileMenu, setProfileMenu] = useState(false);

  const navigate = useNavigate();

  // Get logged-in user
  const getUser = () => {
    const token =
      localStorage.getItem("token") ||
      sessionStorage.getItem("token");

    const savedUser = localStorage.getItem(
      "typemaster_current_user"
    );

    if (token && savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch {
        setUser(null);
      }
    } else {
      setUser(null);
    }
  };

  useEffect(() => {
    getUser();

    window.addEventListener("authChanged", getUser);
    window.addEventListener("storage", getUser);

    return () => {
      window.removeEventListener("authChanged", getUser);
      window.removeEventListener("storage", getUser);
    };
  }, []);

  // Navigation links
  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Typing Test", path: "/typing-test" },
    { name: "Practice", path: "/practice" },
    { name: "Leaderboard", path: "/leaderboard" },
    ...(user
      ? [
          {
            name: "Dashboard",
            path: user.role === "admin" ? "/admin" : "/dashboard",
          },
          ...(user.role !== "admin"
            ? [{ name: "History", path: "/history" }]
            : []),
        ]
      : []),
  ];

  const linkClass = ({ isActive }) =>
    `transition-all duration-300 ${
      isActive
        ? "text-yellow-400"
        : "text-gray-400 hover:text-white"
    }`;

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    sessionStorage.removeItem("token");
    localStorage.removeItem("typemaster_current_user");

    setUser(null);
    setProfileMenu(false);
    setMobileMenu(false);

    window.dispatchEvent(new Event("authChanged"));

    navigate("/login");
  };

  // Profile avatar
  const avatar = user?.profileImage ? (
    <img
      src={user.profileImage}
      alt="Profile"
      className="w-10 h-10 rounded-full object-cover border-2 border-yellow-400"
    />
  ) : (
    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-yellow-400 to-blue-500 flex items-center justify-center text-white font-bold text-lg">
      {user?.fullName?.charAt(0)?.toUpperCase() || "U"}
    </div>
  );

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-[#09090f]/90 backdrop-blur-xl">

      <nav className="max-w-7xl mx-auto px-5 lg:px-8 h-20 flex items-center justify-between">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-yellow-400 to-blue-500 flex items-center justify-center shadow-lg shadow-yellow-400/20">
            <Keyboard size={25} className="text-white" />
          </div>

          <div>
            <h1 className="text-xl font-bold tracking-tight text-white">
              Type<span className="text-yellow-400">Master</span>
            </h1>

            <p className="text-[10px] tracking-[3px] text-gray-500 uppercase">
              Master Your Speed
            </p>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden lg:flex items-center gap-8">
          {navLinks.map((link) => (
            <NavLink
              key={link.name}
              to={link.path}
              end={link.path === "/"}
              className={linkClass}
            >
              <span className="text-sm font-medium">
                {link.name}
              </span>
            </NavLink>
          ))}
        </div>

        {/* Right Actions */}
        <div className="hidden lg:flex items-center gap-4">

          {/* Notification Bell */}
          {user && <NotificationBell />}

          {/* Theme Toggle */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="w-10 h-10 flex items-center justify-center rounded-full border border-white/10 text-gray-400 hover:text-white hover:bg-white/5 transition"
            aria-label="Toggle theme"
          >
            {darkMode ? <Sun size={19} /> : <Moon size={19} />}
          </button>

          {/* Before Login */}
          {!user ? (
            <>
              <Link
                to="/login"
                className="text-sm font-medium text-gray-300 hover:text-white transition"
              >
                Login
              </Link>

              <Link
                to="/register"
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-yellow-400 hover:bg-yellow-400 text-white text-sm font-semibold transition-all duration-300 shadow-lg shadow-yellow-400/20"
              >
                Get Started
                <Zap size={16} />
              </Link>
            </>
          ) : (
            /* After Login: Profile */
            <div className="relative">
              <button
                onClick={() => setProfileMenu(!profileMenu)}
                className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 p-1.5 pr-3 hover:bg-white/10 transition"
              >
                {avatar}

                <span className="text-sm font-medium text-white max-w-24 truncate">
                  {user.fullName?.split(" ")[0] || "User"}
                </span>

                <ChevronDown
                  size={16}
                  className="text-gray-400"
                />
              </button>

              {profileMenu && (
                <div className="absolute right-0 top-14 w-60 rounded-xl border border-white/10 bg-[#11111c] shadow-2xl overflow-hidden">

                  <div className="px-4 py-4 border-b border-white/10">
                    <p className="text-white font-semibold">
                      {user.fullName}
                    </p>
                    <p className="text-gray-500 text-xs truncate mt-1">
                      {user.email}
                    </p>
                    {user.role === "admin" && (
                      <span className="inline-block mt-2 text-xs text-yellow-400">
                        Administrator
                      </span>
                    )}
                  </div>

                  <Link
                    to={user.role === "admin" ? "/admin" : "/dashboard"}
                    onClick={() => setProfileMenu(false)}
                    className="flex items-center gap-3 px-4 py-3 text-gray-300 hover:bg-white/5 hover:text-yellow-400"
                  >
                    <LayoutDashboard size={17} />
                    Dashboard
                  </Link>

                  <Link
                    to="/profile"
                    onClick={() => setProfileMenu(false)}
                    className="flex items-center gap-3 px-4 py-3 text-gray-300 hover:bg-white/5 hover:text-yellow-400"
                  >
                    <UserRound size={17} />
                    My Profile
                  </Link>

                  {user.role !== "admin" && (
                    <Link
                      to="/history"
                      onClick={() => setProfileMenu(false)}
                      className="flex items-center gap-3 px-4 py-3 text-gray-300 hover:bg-white/5 hover:text-yellow-400"
                    >
                      <History size={17} />
                      My History
                    </Link>
                  )}

                  <Link
                    to="/settings"
                    onClick={() => setProfileMenu(false)}
                    className="flex items-center gap-3 px-4 py-3 text-gray-300 hover:bg-white/5 hover:text-yellow-400"
                  >
                    <Settings size={17} />
                    Settings
                  </Link>

                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-3 w-full px-4 py-3 border-t border-white/10 text-red-400 hover:bg-red-500/10"
                  >
                    <LogOut size={17} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMobileMenu(!mobileMenu)}
          className="lg:hidden w-10 h-10 flex items-center justify-center rounded-lg border border-white/10 text-white"
          aria-label="Toggle menu"
        >
          {mobileMenu ? <X size={23} /> : <Menu size={23} />}
        </button>
      </nav>

      {/* Mobile Navigation */}
      {mobileMenu && (
        <div className="lg:hidden border-t border-white/10 bg-[#0d0d16] px-5 py-6">
          <div className="flex flex-col gap-5">

            {navLinks.map((link) => (
              <NavLink
                key={link.name}
                to={link.path}
                end={link.path === "/"}
                onClick={() => setMobileMenu(false)}
                className={linkClass}
              >
                <span className="text-sm font-medium">
                  {link.name}
                </span>
              </NavLink>
            ))}

            {user && (
              <div className="lg:hidden">
                <NotificationBell />
              </div>
            )}

            <div className="border-t border-white/10 pt-5 flex flex-col gap-4">

              {!user ? (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileMenu(false)}
                    className="text-gray-300 text-sm"
                  >
                    Login
                  </Link>

                  <Link
                    to="/register"
                    onClick={() => setMobileMenu(false)}
                    className="text-center bg-yellow-400 hover:bg-yellow-400 text-white py-3 rounded-xl font-semibold"
                  >
                    Get Started
                  </Link>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-3">
                    {avatar}
                    <div className="min-w-0">
                      <p className="text-white font-semibold">
                        {user.fullName}
                      </p>
                      <p className="text-xs text-gray-500 truncate">
                        {user.email}
                      </p>
                    </div>
                  </div>

                  <Link
                    to="/profile"
                    onClick={() => setMobileMenu(false)}
                    className="text-gray-300 text-sm"
                  >
                    <UserRound size={16} className="inline mr-2" />
                    My Profile
                  </Link>

                  <Link
                    to={user.role === "admin" ? "/admin" : "/dashboard"}
                    onClick={() => setMobileMenu(false)}
                    className="text-gray-300 text-sm"
                  >
                    <LayoutDashboard size={16} className="inline mr-2" />
                    Dashboard
                  </Link>

                  <Link
                    to="/settings"
                    onClick={() => setMobileMenu(false)}
                    className="text-gray-300 text-sm"
                  >
                    <Settings size={16} className="inline mr-2" />
                    Settings
                  </Link>

                  <button
                    onClick={handleLogout}
                    className="text-left text-red-400 text-sm"
                  >
                    <LogOut size={16} className="inline mr-2" />
                    Logout
                  </button>
                </>
              )}

            </div>
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
