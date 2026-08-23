import { useState, type ReactNode } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  BarChart3,
  Bell,
  Kanban,
  LayoutDashboard,
  LogOut,
  Moon,
  Sun,
} from "lucide-react";

import { useAuthStore } from "../store/auth";
import { useNotificationStore } from "../store/notifications";
import { useThemeStore } from "../store/theme";

interface LayoutProps {
  children: ReactNode;
}

const navigationLinks = [
  {
    to: "/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
  },
  {
    to: "/board",
    label: "Board",
    icon: Kanban,
  },
  {
    to: "/analytics",
    label: "Analytics",
    icon: BarChart3,
  },
] as const;

export function Layout({ children }: LayoutProps) {
  const navigate = useNavigate();

  const logout = useAuthStore((state) => state.logout);
  const dark = useThemeStore((state) => state.dark);
  const toggleTheme = useThemeStore((state) => state.toggle);

  const notifications =
    useNotificationStore((state) => state.items ?? []) || [];
  const unreadCount = notifications.filter(
    (notification) => !notification.read,
  ).length;

  const [notificationOpen, setNotificationOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-white">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <div
              className="rounded-xl bg-blue-600 p-2 text-white"
              aria-hidden="true"
            >
              <Kanban size={22} />
            </div>

            <span className="text-xl font-bold">SprintDesk</span>
          </div>

          <nav
            className="hidden items-center gap-1 md:flex"
            aria-label="Main navigation"
          >
            {navigationLinks.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  [
                    'flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition',
                    isActive
                      ? 'bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
                      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800',
                  ].join(' ')
                }
              >
                <Icon size={17} aria-hidden="true" />
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              aria-label={
                notificationOpen
                  ? 'Close notifications'
                  : 'Open notifications'
              }
              aria-expanded={notificationOpen}
              onClick={() => setNotificationOpen((open) => !open)}
              className="relative rounded-lg p-2 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:hover:bg-slate-800"
            >
              <Bell size={20} aria-hidden="true" />

              {unreadCount > 0 && (
                <span
                  aria-label={`${unreadCount} unread notifications`}
                  className="absolute -right-1 -top-1 min-w-5 rounded-full bg-red-600 px-1 text-center text-xs leading-5 text-white"
                >
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </button>

            <button
              type="button"
              aria-label={
                dark ? 'Switch to light theme' : 'Switch to dark theme'
              }
              onClick={toggleTheme}
              className="rounded-lg p-2 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:hover:bg-slate-800"
            >
              {dark ? (
                <Sun size={20} aria-hidden="true" />
              ) : (
                <Moon size={20} aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              aria-label="Logout"
              onClick={handleLogout}
              className="rounded-lg p-2 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:hover:bg-slate-800"
            >
              <LogOut size={20} aria-hidden="true" />
            </button>
          </div>
        </div>

        {notificationOpen && <NotificationPanel close={() => setNotificationOpen(false)} />}
      </header>

      <main className="mx-auto max-w-[1500px] p-4 md:p-6">
        {children}
      </main>
    </div>
  );
}

interface NotificationPanelProps {
  close: () => void;
}

function NotificationPanel({ close }: NotificationPanelProps) {
  const items = (useNotificationStore((state) => state.items ?? []) || []).slice(0, 20);

  const markAsRead = useNotificationStore((state) => state.read);
  const markAllAsRead = useNotificationStore((state) => state.readAll);

  const handleNotificationClick = (id: string | number) => {
    markAsRead(id as number);
    close();
  };

  return (
    <div className="absolute right-4 top-full mt-2 w-[min(380px,calc(100vw-2rem))] rounded-xl border border-slate-200 bg-white p-3 shadow-xl dark:border-slate-700 dark:bg-slate-900">
      <div className="mb-2 flex items-center justify-between gap-3">
        <h2 className="font-semibold">Notifications</h2>

        {items.some((item) => !item.read) && (
          <button
            type="button"
            className="text-xs font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400"
            onClick={markAllAsRead}
          >
            Mark all read
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <p className="p-4 text-sm text-slate-500">No notifications</p>
      ) : (
        <div className="max-h-[60vh] space-y-1 overflow-y-auto">
          {items.map((notification) => (
            <button
              key={notification.id}
              type="button"
              onClick={() => handleNotificationClick(notification.id)}
              className={[
                'w-full rounded-lg p-3 text-left text-sm transition',
                'hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500',
                'dark:hover:bg-slate-800',
                !notification.read ? 'bg-blue-50 dark:bg-blue-950/40' : '',
              ].join(' ')}
            >
              <span className="block font-semibold text-slate-900 dark:text-white">
                {notification.title}
              </span>

              <span className="mt-1 block text-slate-500 dark:text-slate-400">
                {notification.message}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}