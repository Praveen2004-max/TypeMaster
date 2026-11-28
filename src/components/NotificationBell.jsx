
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  CheckCheck,
  Trash2,
  X,
  Trophy,
  Keyboard,
  UserRound,
  BookOpen,
  Award,
  Info,
  Loader2,
} from "lucide-react";
import { apiRequest } from "../services/api";

const getNotificationIcon = (type) => {
  const icons = {
    account: UserRound,
    test: Keyboard,
    achievement: Trophy,
    leaderboard: Award,
    lesson: BookOpen,
    system: Info,
  };

  return icons[type] || Bell;
};

function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  const fetchNotifications = async (showLoader = false) => {
    try {
      if (showLoader) setLoading(true);

      setError("");

      const data = await apiRequest("/notifications");

      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch (err) {
      setError(err.message || "Unable to load notifications");
    } finally {
      if (showLoader) setLoading(false);
    }
  };

  // Initial fetch and polling
  useEffect(() => {
    fetchNotifications(true);

    const interval = setInterval(() => {
      fetchNotifications(false);
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick
      );
    };
  }, []);

  const handleOpen = () => {
    const nextState = !open;
    setOpen(nextState);

    if (nextState) {
      fetchNotifications(true);
    }
  };

  const handleMarkRead = async (id) => {
    try {
      await apiRequest(`/notifications/${id}/read`, {
        method: "PATCH",
      });

      setNotifications((previous) =>
        previous.map((item) =>
          item._id === id
            ? { ...item, isRead: true }
            : item
        )
      );

      setUnreadCount((previous) => Math.max(0, previous - 1));
    } catch (err) {
      setError(err.message);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await apiRequest("/notifications/read-all", {
        method: "PATCH",
      });

      setNotifications((previous) =>
        previous.map((item) => ({
          ...item,
          isRead: true,
        }))
      );

      setUnreadCount(0);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      await apiRequest(`/notifications/${id}`, {
        method: "DELETE",
      });

      const deleted = notifications.find(
        (item) => item._id === id
      );

      setNotifications((previous) =>
        previous.filter((item) => item._id !== id)
      );

      if (deleted && !deleted.isRead) {
        setUnreadCount((previous) =>
          Math.max(0, previous - 1)
        );
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleNotificationClick = async (notification) => {
    if (!notification.isRead) {
      await handleMarkRead(notification._id);
    }

    setOpen(false);

    if (notification.link?.startsWith("/")) {
      navigate(notification.link);
    }
  };

  const formatDate = (date) => {
    const notificationDate = new Date(date);

    if (Number.isNaN(notificationDate.getTime())) {
      return "";
    }

    return notificationDate.toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Notification Button */}
      <button
        onClick={handleOpen}
        aria-label="Notifications"
        aria-expanded={open}
        className="relative w-10 h-10 flex items-center justify-center rounded-full border border-white/10 text-gray-400 hover:text-white hover:bg-white/5 transition"
      >
        <Bell size={20} />

        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 flex items-center justify-center rounded-full bg-red-500 text-white text-[10px] font-bold border-2 border-[#09090f]">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute right-0 top-14 w-[min(380px,calc(100vw-32px))] rounded-2xl border border-white/10 bg-[#11111c] shadow-2xl shadow-black/40 overflow-hidden z-[100]">

          {/* Header */}
          <div className="flex items-center justify-between px-4 py-4 border-b border-white/10">
            <div>
              <h3 className="text-white font-bold text-base">
                Notifications
              </h3>

              <p className="text-xs text-gray-500 mt-1">
                {unreadCount} unread notifications
              </p>
            </div>

            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAllRead}
                  title="Mark all as read"
                  className="w-8 h-8 flex items-center justify-center rounded-lg text-violet-400 hover:bg-violet-500/10"
                >
                  <CheckCheck size={18} />
                </button>
              )}

              <button
                onClick={() => setOpen(false)}
                className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:bg-white/5 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Notification List */}
          <div className="max-h-[420px] overflow-y-auto">

            {loading ? (
              <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                <Loader2
                  size={25}
                  className="animate-spin text-violet-400 mb-3"
                />
                <p className="text-sm">Loading notifications...</p>
              </div>
            ) : error ? (
              <div className="text-center px-5 py-10">
                <p className="text-sm text-red-400 mb-3">
                  {error}
                </p>

                <button
                  onClick={() => fetchNotifications(true)}
                  className="text-sm text-violet-400 hover:text-violet-300"
                >
                  Try again
                </button>
              </div>
            ) : notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 px-5">
                <div className="w-14 h-14 rounded-full bg-violet-500/10 flex items-center justify-center mb-4">
                  <Bell size={25} className="text-violet-400" />
                </div>

                <h4 className="text-white font-semibold">
                  All caught up!
                </h4>

                <p className="text-gray-500 text-sm mt-1 text-center">
                  You don't have any notifications yet.
                </p>
              </div>
            ) : (
              notifications.map((notification) => {
                const Icon = getNotificationIcon(
                  notification.type
                );

                return (
                  <div
                    key={notification._id}
                    className={`group relative flex gap-3 p-4 border-b border-white/5 transition ${
                      notification.isRead
                        ? "bg-transparent"
                        : "bg-violet-500/[0.06]"
                    }`}
                  >
                    {/* Icon */}
                    <div className="w-10 h-10 shrink-0 rounded-xl bg-violet-500/10 flex items-center justify-center text-violet-400">
                      <Icon size={19} />
                    </div>

                    {/* Content */}
                    <button
                      onClick={() =>
                        handleNotificationClick(notification)
                      }
                      className="flex-1 min-w-0 text-left"
                    >
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-white truncate">
                          {notification.title}
                        </p>

                        {!notification.isRead && (
                          <span className="w-2 h-2 shrink-0 rounded-full bg-violet-400" />
                        )}
                      </div>

                      <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                        {notification.message}
                      </p>

                      <p className="text-[10px] text-gray-600 mt-2">
                        {formatDate(notification.createdAt)}
                      </p>
                    </button>

                    {/* Delete */}
                    <button
                      onClick={() =>
                        handleDelete(notification._id)
                      }
                      title="Delete notification"
                      className="w-8 h-8 shrink-0 flex items-center justify-center rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-500/10 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer */}
          {!loading && notifications.length > 0 && (
            <div className="px-4 py-3 border-t border-white/10 text-center">
              <p className="text-xs text-gray-500">
                Showing latest 50 notifications
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default NotificationBell;
