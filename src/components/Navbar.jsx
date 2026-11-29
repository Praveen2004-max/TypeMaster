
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
  // UP = HIDE
  // DOWN = SHOW
  // TOP = ALWAYS SHOW
  // =====================================

  useEffect(() => {
    previousScrollY.current = window.scrollY;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const previousY = previousScrollY.current;

      // Always show at page top
      if (currentScrollY <= 10) {
        setIsVisible(true);
        previousScrollY.current = currentScrollY;
        return;
      }

      const difference = currentScrollY - previousY;

      // Ignore very small scroll movements
      if (Math.abs(difference) < 6) return;

      // Scrolling upward = hide
      if (difference < 0) {
        setIsVisible(false);
        setMobileMenu(false);
        setProfileMenu(false);
      }

      // Scrolling downward = show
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
  // NAV LINK STYLE
  // =====================================

  const linkClass = ({ isActive }) =>
    `relative whitespace-nowrap px-1 py-1.5 text-[12px] font-medium transition-colors duration-200
    after:absolute after:bottom-0 after:left-1 after:h-[2px]
    after:rounded-full after:bg-yellow-400 after:transition-all after:duration-200
    ${
      isActive
        ? "text-yellow-400 after:w-[calc(100%-8px)]"
        : "text-gray-400 after:w-0 hover:text-white hover:after:w-[calc(100%-8px)]"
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
  // AVATAR
  // =====================================

  const avatar = user?.profileImage ? (
    <img
      src={user.profileImage}
      alt="Profile"
      className="h-7 w-7 rounded-full border border-yellow-400 object-cover"
    />
  ) : (
    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-yellow-400 to-blue-500 text-xs font-bold text-white">
      {user?.fullName?.charAt(0)?.toUpperCase() || "U"}
    </div>
  );

  // =====================================
  // CLOSE MENUS
  // =====================================

  const closeMenus = () => {
    setMobileMenu(false);
    setProfileMenu(false);
  };

  // =====================================
  // COMPONENT UI
  // =====================================

  return (
    <header
      className={`sticky top-0 z-50 w-full border-b border-white/[0.07]
      bg-[#09090f]/90 backdrop-blur-xl
      transition-all duration-300 ease-in-out
      ${
        isVisible
          ? "translate-y-0 opacity-100"
          : "-translate-y-full pointer-events-none opacity-0"
      }`}
    >
      {/* =====================================
          ULTRA COMPACT NAVBAR
      ===================================== */}

      <nav className="mx-auto flex h-[52px] max-w-7xl items-center justify-between gap-3 px-3 sm:px-5 lg:px-7">

        {/* LOGO */}

        <Link
          to="/"
          onClick={closeMenus}
          className="group flex shrink-0 items-center gap-2"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-yellow-400 to-yellow-600 shadow-md shadow-yellow-400/10 transition-transform duration-200 group-hover:scale-105">
            <Keyboard size={18} className="text-black" />
          </div>

          <h1 className="text-[15px] font-extrabold tracking-tight text-white">
            Type<span className="text-yellow-400">Master</span>
          </h1>
        </Link>

        {/* =====================================
            DESKTOP NAVIGATION
        ===================================== */}

        <div className="hidden items-center gap-2 lg:flex xl:gap-3">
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
            DESKTOP RIGHT ACTIONS
        ===================================== */}

        <div className="hidden shrink-0 items-center gap-2 lg:flex">

          {/* NOTIFICATION */}

          {user && (
            <div className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition hover:bg-white/5 hover:text-yellow-400">
              <NotificationBell />
            </div>
          )}

          {/* THEME TOGGLE */}

          <button
            onClick={() => setDarkMode(!darkMode)}
            aria-label="Toggle theme"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] text-gray-400 transition hover:border-yellow-400/30 hover:text-yellow-400"
          >
            {darkMode ? (
              <Sun size={15} />
            ) : (
              <Moon size={15} />
            )}
          </button>

          {/* LOGIN / REGISTER */}

          {!user ? (
            <div className="flex items-center gap-3 pl-1">
              <Link
                to="/login"
                className="text-xs font-medium text-gray-300 transition hover:text-white"
              >
                Login
              </Link>

              <Link
                to="/register"
                className="flex items-center gap-1.5 rounded-md bg-yellow-400 px-3 py-1.5 text-[11px] font-bold text-black transition hover:bg-yellow-300"
              >
                Get Started
                <Zap size={12} />
              </Link>
            </div>
          ) : (

            /* PROFILE AVATAR + DROPDOWN */

            <div className="relative pl-1">
              <button
                onClick={() => setProfileMenu(!profileMenu)}
                aria-label="Open profile menu"
                aria-expanded={profileMenu}
                className="flex items-center gap-1.5 rounded-full border border-white/10 p-0.5 pr-2 transition hover:border-yellow-400/40 hover:bg-white/5"
              >
                {avatar}

                <ChevronDown
                  size={13}
                  className={`text-gray-400 transition-transform ${
                    profileMenu ? "rotate-180" : ""
                  }`}
                />
              </button>

              {profileMenu && (
                <div className="absolute right-0 top-10 z-50 w-56 overflow-hidden rounded-xl border border-white/10 bg-[#11111c] shadow-2xl shadow-black/40">

                  {/* USER INFO */}

                  <div className="border-b border-white/10 px-4 py-3">
                    <p className="truncate text-xs font-semibold text-white">
                      {user.fullName}
                    </p>

                    <p className="mt-1 truncate text-[10px] text-gray-500">
                      {user.email}
                    </p>

                    {user.role === "admin" && (
                      <span className="mt-1.5 inline-block text-[10px] font-semibold text-yellow-400">
                        Administrator
                      </span>
                    )}
                  </div>

                  {/* DASHBOARD */}

                  <Link
                    to={
                      user.role === "admin"
                        ? "/admin"
                        : "/dashboard"
                    }
                    onClick={closeMenus}
                    className="flex items-center gap-3 px-4 py-2.5 text-xs text-gray-300 transition hover:bg-white/5 hover:text-yellow-400"
                  >
                    <LayoutDashboard size={15} />
                    Dashboard
                  </Link>

                  {/* PROFILE */}

                  <Link
                    to="/profile"
                    onClick={closeMenus}
                    className="flex items-center gap-3 px-4 py-2.5 text-xs text-gray-300 transition hover:bg-white/5 hover:text-yellow-400"
                  >
                    <UserRound size={15} />
                    My Profile
                  </Link>

                  {/* HISTORY */}

                  {user.role !== "admin" && (
                    <Link
                      to="/history"
                      onClick={closeMenus}
                      className="flex items-center gap-3 px-4 py-2.5 text-xs text-gray-300 transition hover:bg-white/5 hover:text-yellow-400"
                    >
                      <History size={15} />
                      My History
                    </Link>
                  )}

                  {/* SETTINGS */}

                  <Link
                    to="/settings"
                    onClick={closeMenus}
                    className="flex items-center gap-3 px-4 py-2.5 text-xs text-gray-300 transition hover:bg-white/5 hover:text-yellow-400"
                  >
                    <Settings size={15} />
                    Settings
                  </Link>

                  {/* LOGOUT */}

                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 border-t border-white/10 px-4 py-2.5 text-xs text-red-400 transition hover:bg-red-500/10"
                  >
                    <LogOut size={15} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* =====================================
            MOBILE ACTIONS
        ===================================== */}

        <div className="flex shrink-0 items-center gap-2 lg:hidden">

          {/* MOBILE NOTIFICATION */}

          {user && (
            <div className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400">
              <NotificationBell />
            </div>
          )}

          {/* MOBILE PROFILE */}

          {user && (
            <button
              onClick={() => {
                setProfileMenu(!profileMenu);
                setMobileMenu(false);
              }}
              aria-label="Open profile"
              className="rounded-full"
            >
              {avatar}
            </button>
          )}

          {/* MOBILE MENU BUTTON */}

          <button
            onClick={() => {
              setMobileMenu(!mobileMenu);
              setProfileMenu(false);
            }}
            aria-label="Toggle menu"
            aria-expanded={mobileMenu}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-gray-300 transition hover:border-yellow-400/30 hover:text-yellow-400"
          >
            {mobileMenu ? (
              <X size={18} />
            ) : (
              <Menu size={18} />
            )}
          </button>
        </div>
      </nav>

      {/* =====================================
          MOBILE PROFILE DROPDOWN
      ===================================== */}

      {user && profileMenu && (
        <div className="absolute right-3 top-[48px] z-[60] w-56 overflow-hidden rounded-xl border border-white/10 bg-[#11111c] shadow-2xl lg:hidden">

          <div className="border-b border-white/10 px-4 py-3">
            <p className="truncate text-xs font-semibold text-white">
              {user.fullName}
            </p>
            <p className="mt-1 truncate text-[10px] text-gray-500">
              {user.email}
            </p>
          </div>

          <Link
            to={user.role === "admin" ? "/admin" : "/dashboard"}
            onClick={closeMenus}
            className="flex items-center gap-3 px-4 py-2.5 text-xs text-gray-300 hover:bg-white/5 hover:text-yellow-400"
          >
            <LayoutDashboard size={15} />
            Dashboard
          </Link>

          <Link
            to="/profile"
            onClick={closeMenus}
            className="flex items-center gap-3 px-4 py-2.5 text-xs text-gray-300 hover:bg-white/5 hover:text-yellow-400"
          >
            <UserRound size={15} />
            My Profile
          </Link>

          {user.role !== "admin" && (
            <Link
              to="/history"
              onClick={closeMenus}
              className="flex items-center gap-3 px-4 py-2.5 text-xs text-gray-300 hover:bg-white/5 hover:text-yellow-400"
            >
              <History size={15} />
              My History
            </Link>
          )}

          <Link
            to="/settings"
            onClick={closeMenus}
            className="flex items-center gap-3 px-4 py-2.5 text-xs text-gray-300 hover:bg-white/5 hover:text-yellow-400"
          >
            <Settings size={15} />
            Settings
          </Link>

          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 border-t border-white/10 px-4 py-2.5 text-xs text-red-400 hover:bg-red-500/10"
          >
            <LogOut size={15} />
            Logout
          </button>
        </div>
      )}

      {/* =====================================
          MOBILE NAVIGATION
      ===================================== */}

      <div
        className={`overflow-hidden border-t border-white/[0.07] bg-[#0d0d16]/95 transition-all duration-300 lg:hidden ${
          mobileMenu
            ? "max-h-[600px] opacity-100"
            : "max-h-0 border-t-transparent opacity-0"
        }`}
      >
        <div className="px-4 py-3">

          {/* MOBILE LINKS */}

          <div className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <NavLink
                key={link.name}
                to={link.path}
                end={link.path === "/"}
                onClick={closeMenus}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2.5 text-xs font-medium transition ${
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

          {/* MOBILE THEME TOGGLE */}

          <button
            onClick={() => setDarkMode(!darkMode)}
            className="mt-2 flex w-full items-center gap-3 rounded-lg border border-white/10 px-3 py-2.5 text-xs text-gray-300 transition hover:bg-white/5"
          >
            {darkMode ? (
              <Sun size={15} />
            ) : (
              <Moon size={15} />
            )}
            {darkMode ? "Light Mode" : "Dark Mode"}
          </button>

          {/* MOBILE AUTH ACTIONS */}

          {!user && (
            <div className="mt-3 flex gap-2 border-t border-white/10 pt-3">
              <Link
                to="/login"
                onClick={closeMenus}
                className="flex-1 rounded-lg border border-white/10 py-2.5 text-center text-xs text-gray-300"
              >
                Login
              </Link>

              <Link
                to="/register"
                onClick={closeMenus}
                className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-yellow-400 py-2.5 text-xs font-bold text-black"
              >
                Get Started
                <Zap size={13} />
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;
