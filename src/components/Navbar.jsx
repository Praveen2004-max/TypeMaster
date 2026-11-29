
import { useState, useEffect, useRef } from "react";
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

  // Navbar visibility
  const [isVisible, setIsVisible] = useState(true);

  const previousScrollY = useRef(0);

  const navigate = useNavigate();

  // =====================================
  // GET LOGGED-IN USER
  // =====================================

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

  // =====================================
  // AUTO HIDE / SHOW NAVBAR
  // Scroll up = Hide
  // Scroll down = Show
  // Top = Always visible
  // =====================================

  useEffect(() => {
    previousScrollY.current = window.scrollY;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const previousY = previousScrollY.current;

      // Always show navbar at page top
      if (currentScrollY <= 10) {
        setIsVisible(true);
        previousScrollY.current = currentScrollY;
        return;
      }

      const difference = currentScrollY - previousY;

      // Ignore tiny scroll movements
      if (Math.abs(difference) < 6) {
        return;
      }

      // User scrolls upward
      if (difference < 0) {
        setIsVisible(false);
        setMobileMenu(false);
        setProfileMenu(false);
      }

      // User scrolls downward
      if (difference > 0) {
        setIsVisible(true);
      }

      previousScrollY.current = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // =====================================
  // NAVIGATION LINKS
  // =====================================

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

  // =====================================
  // NAV LINK STYLING
  // =====================================

  const linkClass = ({ isActive }) =>
    `relative whitespace-nowrap py-2 text-[13px] font-medium transition-all duration-200
    ${
      isActive
        ? "text-yellow-400"
        : "text-gray-400 hover:text-white"
    }
    after:absolute after:bottom-0 after:left-0 after:h-[2px]
    after:rounded-full after:bg-yellow-400 after:transition-all
    after:duration-300
    ${
      isActive
        ? "after:w-full"
        : "after:w-0 hover:after:w-full"
    }`;

  // =====================================
  // LOGOUT
  // =====================================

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

  // =====================================
  // PROFILE AVATAR
  // =====================================

  const avatar = user?.profileImage ? (
    <img
      src={user.profileImage}
      alt="Profile"
      className="h-8 w-8 rounded-full border-2 border-yellow-400 object-cover"
    />
  ) : (
    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-yellow-400 to-blue-500 text-sm font-bold text-white">
      {user?.fullName?.charAt(0)?.toUpperCase() || "U"}
    </div>
  );

  // =====================================
  // CLOSE MENUS
  // =====================================

  const closeMenus = () => {
    setProfileMenu(false);
    setMobileMenu(false);
  };

  // =====================================
  // UI
  // =====================================

  return (
    <header
      className={`sticky top-0 z-50 w-full border-b border-white/[0.07]
      bg-[#09090f]/85 backdrop-blur-2xl
      transition-all duration-300 ease-in-out
      ${
        isVisible
          ? "translate-y-0 opacity-100"
          : "-translate-y-full opacity-0 pointer-events-none"
      }`}
    >
      {/* =====================================
          MAIN NAVBAR
      ===================================== */}

      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">

        {/* LOGO */}

        <Link
          to="/"
          onClick={closeMenus}
          className="group flex shrink-0 items-center gap-2.5"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-yellow-400 to-yellow-600 shadow-lg shadow-yellow-400/10 transition-transform duration-300 group-hover:scale-105">
            <Keyboard size={21} className="text-black" />
          </div>

          <div className="leading-tight">
            <h1 className="text-lg font-extrabold tracking-tight text-white">
              Type<span className="text-yellow-400">Master</span>
            </h1>

            <p className="mt-0.5 text-[8px] font-medium uppercase tracking-[2px] text-gray-500">
              Master Your Speed
            </p>
          </div>
        </Link>

        {/* =====================================
            DESKTOP NAVIGATION
        ===================================== */}

        <div className="hidden items-center gap-5 lg:flex xl:gap-7">
          {navLinks.map((link) => (
            <NavLink
              key={link.name}
              to={link.path}
              end={link.path === "/"}
              className={linkClass}
            >
              {link.name}
            </NavLink>
          ))}
        </div>

        {/* =====================================
            DESKTOP ACTIONS
        ===================================== */}

        <div className="hidden items-center gap-3 lg:flex">

          {/* Notifications */}

          {user && (
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 transition hover:border-yellow-400/30 hover:bg-white/5">
              <NotificationBell />
            </div>
          )}

          {/* Theme Toggle */}

          <button
            onClick={() => setDarkMode(!darkMode)}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-gray-400 transition hover:border-yellow-400/30 hover:bg-white/5 hover:text-yellow-400"
            aria-label="Toggle theme"
          >
            {darkMode ? (
              <Sun size={17} />
            ) : (
              <Moon size={17} />
            )}
          </button>

          {/* BEFORE LOGIN */}

          {!user ? (
            <div className="flex items-center gap-4 pl-1">

              <Link
                to="/login"
                className="text-[13px] font-medium text-gray-300 transition hover:text-white"
              >
                Login
              </Link>

              <Link
                to="/register"
                className="flex items-center gap-2 rounded-lg bg-yellow-400 px-4 py-2 text-xs font-bold text-black shadow-lg shadow-yellow-400/10 transition hover:-translate-y-0.5 hover:bg-yellow-300"
              >
                Get Started
                <Zap size={14} />
              </Link>

            </div>
          ) : (

            /* AFTER LOGIN: PROFILE */

            <div className="relative pl-1">

              <button
                onClick={() => setProfileMenu(!profileMenu)}
                className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] py-1 pl-1 pr-2.5 transition hover:border-yellow-400/30 hover:bg-white/[0.08]"
              >
                {avatar}

                <span className="max-w-20 truncate text-xs font-semibold text-gray-200">
                  {user.fullName?.split(" ")[0] || "User"}
                </span>

                <ChevronDown
                  size={14}
                  className={`text-gray-400 transition-transform ${
                    profileMenu ? "rotate-180" : ""
                  }`}
                />
              </button>

              {/* PROFILE DROPDOWN */}

              {profileMenu && (
                <div className="absolute right-0 top-12 z-50 w-60 overflow-hidden rounded-xl border border-white/10 bg-[#11111c] shadow-2xl shadow-black/40">

                  {/* User Information */}

                  <div className="border-b border-white/10 px-4 py-3.5">
                    <p className="truncate text-sm font-semibold text-white">
                      {user.fullName}
                    </p>

                    <p className="mt-1 truncate text-xs text-gray-500">
                      {user.email}
                    </p>

                    {user.role === "admin" && (
                      <span className="mt-2 inline-block text-[10px] font-semibold uppercase tracking-wider text-yellow-400">
                        Administrator
                      </span>
                    )}
                  </div>

                  {/* Dashboard */}

                  <Link
                    to={
                      user.role === "admin"
                        ? "/admin"
                        : "/dashboard"
                    }
                    onClick={closeMenus}
                    className="flex items-center gap-3 px-4 py-2.5 text-xs text-gray-300 transition hover:bg-white/5 hover:text-yellow-400"
                  >
                    <LayoutDashboard size={16} />
                    Dashboard
                  </Link>

                  {/* Profile */}

                  <Link
                    to="/profile"
                    onClick={closeMenus}
                    className="flex items-center gap-3 px-4 py-2.5 text-xs text-gray-300 transition hover:bg-white/5 hover:text-yellow-400"
                  >
                    <UserRound size={16} />
                    My Profile
                  </Link>

                  {/* History */}

                  {user.role !== "admin" && (
                    <Link
                      to="/history"
                      onClick={closeMenus}
                      className="flex items-center gap-3 px-4 py-2.5 text-xs text-gray-300 transition hover:bg-white/5 hover:text-yellow-400"
                    >
                      <History size={16} />
                      My History
                    </Link>
                  )}

                  {/* Settings */}

                  <Link
                    to="/settings"
                    onClick={closeMenus}
                    className="flex items-center gap-3 px-4 py-2.5 text-xs text-gray-300 transition hover:bg-white/5 hover:text-yellow-400"
                  >
                    <Settings size={16} />
                    Settings
                  </Link>

                  {/* Logout */}

                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 border-t border-white/10 px-4 py-3 text-xs text-red-400 transition hover:bg-red-500/10"
                  >
                    <LogOut size={16} />
                    Logout
                  </button>

                </div>
              )}
            </div>
          )}
        </div>

        {/* =====================================
            MOBILE MENU BUTTON
        ===================================== */}

        <div className="flex items-center gap-2 lg:hidden">

          {/* Mobile Notification */}

          {user && (
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10">
              <NotificationBell />
            </div>
          )}

          {/* Mobile Profile */}

          {user && (
            <Link
              to="/profile"
              onClick={closeMenus}
              className="rounded-full"
            >
              {avatar}
            </Link>
          )}

          {/* Menu Toggle */}

          <button
            onClick={() => setMobileMenu(!mobileMenu)}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-gray-300 transition hover:border-yellow-400/30 hover:bg-white/5 hover:text-yellow-400"
            aria-label="Toggle menu"
            aria-expanded={mobileMenu}
          >
            {mobileMenu ? (
              <X size={20} />
            ) : (
              <Menu size={20} />
            )}
          </button>

        </div>
      </nav>

      {/* =====================================
          MOBILE NAVIGATION
      ===================================== */}

      <div
        className={`overflow-hidden border-t border-white/[0.07] bg-[#0d0d16]/95 transition-all duration-300 lg:hidden ${
          mobileMenu
            ? "max-h-[650px] opacity-100"
            : "max-h-0 border-t-transparent opacity-0"
        }`}
      >
        <div className="px-5 py-4">

          {/* Mobile Links */}

          <div className="flex flex-col gap-1">

            {navLinks.map((link) => (
              <NavLink
                key={link.name}
                to={link.path}
                end={link.path === "/"}
                onClick={closeMenus}
                className={({ isActive }) =>
                  `flex items-center rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? "bg-yellow-400/10 text-yellow-400"
                      : "text-gray-400 hover:bg-white/5 hover:text-white"
                  }`
                }
              >
                {link.name}
              </NavLink>
            ))}

          </div>

          {/* Mobile Theme Toggle */}

          <button
            onClick={() => setDarkMode(!darkMode)}
            className="mt-3 flex w-full items-center gap-3 rounded-lg border border-white/10 px-3 py-2.5 text-sm text-gray-300 transition hover:bg-white/5"
          >
            {darkMode ? (
              <Sun size={17} />
            ) : (
              <Moon size={17} />
            )}

            {darkMode ? "Light Mode" : "Dark Mode"}
          </button>

          {/* Mobile User Section */}

          <div className="mt-4 border-t border-white/10 pt-4">

            {!user ? (
              <div className="flex flex-col gap-3">

                <Link
                  to="/login"
                  onClick={closeMenus}
                  className="rounded-lg px-3 py-2 text-sm text-gray-300 transition hover:bg-white/5"
                >
                  Login
                </Link>

                <Link
                  to="/register"
                  onClick={closeMenus}
                  className="flex items-center justify-center gap-2 rounded-lg bg-yellow-400 py-2.5 text-sm font-bold text-black transition hover:bg-yellow-300"
                >
                  Get Started
                  <Zap size={15} />
                </Link>

              </div>
            ) : (
              <div className="space-y-2">

                {/* User Details */}

                <div className="mb-3 flex items-center gap-3 rounded-lg bg-white/[0.04] p-3">
                  {avatar}

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">
                      {user.fullName}
                    </p>

                    <p className="truncate text-xs text-gray-500">
                      {user.email}
                    </p>
                  </div>
                </div>

                {/* Profile */}

                <Link
                  to="/profile"
                  onClick={closeMenus}
                  className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-300 transition hover:bg-white/5"
                >
                  <UserRound size={16} />
                  My Profile
                </Link>

                {/* Dashboard */}

                <Link
                  to={
                    user.role === "admin"
                      ? "/admin"
                      : "/dashboard"
                  }
                  onClick={closeMenus}
                  className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-300 transition hover:bg-white/5"
                >
                  <LayoutDashboard size={16} />
                  Dashboard
                </Link>

                {/* History */}

                {user.role !== "admin" && (
                  <Link
                    to="/history"
                    onClick={closeMenus}
                    className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-300 transition hover:bg-white/5"
                  >
                    <History size={16} />
                    My History
                  </Link>
                )}

                {/* Settings */}

                <Link
                  to="/settings"
                  onClick={closeMenus}
                  className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-300 transition hover:bg-white/5"
                >
                  <Settings size={16} />
                  Settings
                </Link>

                {/* Logout */}

                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-red-400 transition hover:bg-red-500/10"
                >
                  <LogOut size={16} />
                  Logout
                </button>

              </div>
            )}
          </div>

        </div>
      </div>
    </header>
  );
}

export default Navbar;
