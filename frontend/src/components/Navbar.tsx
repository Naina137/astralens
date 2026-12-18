import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Bell, Command, LogOut, Moon, Sun, User as UserIcon } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { AstralensLogo } from "./AstralensLogo";

export const Navbar: React.FC<{ onOpenCommand: () => void }> = ({ onOpenCommand }) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/60 dark:border-slate-800/70 bg-ivory-50/80 dark:bg-midnight-950/75 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 group">
          <AstralensLogo size={38} />
          <div>
            <span className="font-display font-bold text-lg tracking-tight">ASTRALENS</span>
            <span className="hidden sm:block text-[10px] tracking-widest uppercase text-slate-500 dark:text-slate-400 -mt-1">
              See clearly. Rise with proof.
            </span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          <Link
            to="/courses"
            className={`transition-colors ${
              isActive("/courses") ? "text-violet-500 dark:text-teal-300" : "text-slate-600 dark:text-slate-300 hover:text-violet-500"
            }`}
          >
            Courses
          </Link>
          <Link
            to="/verify"
            className={`transition-colors ${
              location.pathname.startsWith("/verify")
                ? "text-violet-500 dark:text-teal-300"
                : "text-slate-600 dark:text-slate-300 hover:text-violet-500"
            }`}
          >
            Verify Certificate
          </Link>
          {user && (
            <Link
              to="/portal/dashboard"
              className={`transition-colors ${
                location.pathname.startsWith("/portal")
                  ? "text-violet-500 dark:text-teal-300"
                  : "text-slate-600 dark:text-slate-300 hover:text-violet-500"
              }`}
            >
              Student Portal
            </Link>
          )}
          {(user?.role === "instructor" || user?.role === "admin") && (
            <Link
              to="/instructor"
              className={`transition-colors ${
                isActive("/instructor") ? "text-violet-500 dark:text-teal-300" : "text-slate-600 dark:text-slate-300 hover:text-violet-500"
              }`}
            >
              Instructor
            </Link>
          )}
          {user?.role === "admin" && (
            <Link
              to="/admin"
              className={`transition-colors ${
                isActive("/admin") ? "text-violet-500 dark:text-teal-300" : "text-slate-600 dark:text-slate-300 hover:text-violet-500"
              }`}
            >
              Admin
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenCommand}
            aria-label="Open command palette"
            className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs border border-slate-300/60 dark:border-slate-700/70 text-slate-600 dark:text-slate-300 hover:border-violet-400/60 transition-colors"
          >
            <Command className="w-3.5 h-3.5 text-violet-400" />
            <span>Jump</span>
            <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
              Ctrl K
            </kbd>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="p-2 rounded-xl border border-slate-300/60 dark:border-slate-700/70 hover:border-violet-400/60 transition-colors"
          >
            {theme === "dark" ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-violet-600" />}
          </button>

          {user ? (
            <>
              <Link
                to="/portal/notifications"
                aria-label="Notifications"
                className="p-2 rounded-xl border border-slate-300/60 dark:border-slate-700/70 hover:border-teal-400/60 transition-colors"
              >
                <Bell className="w-4 h-4 text-teal-400" />
              </Link>
              <Link
                to="/portal/profile"
                className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-violet-500/15 border border-violet-400/30 text-sm font-medium"
              >
                <UserIcon className="w-3.5 h-3.5 text-violet-400" />
                <span>{user.name.split(" ")[0]}</span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate("/");
                }}
                aria-label="Sign out"
                className="p-2 rounded-xl border border-slate-300/60 dark:border-slate-700/70 hover:border-pink-400/60 text-slate-500 dark:text-slate-300"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="px-3.5 py-1.5 rounded-xl text-sm font-medium hover:text-violet-400 transition-colors"
              >
                Sign in
              </Link>
              <Link
                to="/signup"
                className="px-4 py-1.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-violet-600 via-fuchsia-600 to-teal-500 shadow-aurora hover:opacity-95 transition-opacity"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
