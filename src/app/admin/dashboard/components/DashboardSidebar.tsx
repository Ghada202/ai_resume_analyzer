
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  FileText,
  Activity,
  ShieldCheck,
  LogOut,
  BrainCircuit,
  X,
  Menu,
} from "lucide-react";
import { useState } from "react";

type DashboardSidebarProps = {
  adminName?: string;
};

const menuItems = [
  {
    name: "Dashboard",
    href: "/admin/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "User Management",
    href: "/admin/dashboard#users",
    icon: Users,
  },
  {
    name: "Resume Analyses",
    href: "/admin/dashboard#analyses",
    icon: FileText,
  },
  {
    name: "AI Analytics",
    href: "/admin/dashboard#ai-analytics",
    icon: BrainCircuit,
  },
  {
    name: "System Overview",
    href: "/admin/dashboard#system",
    icon: Activity,
  },
];

export default function DashboardSidebar({
  adminName = "Administrator",
}: DashboardSidebarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    if (loggingOut) return;

    try {
      setLoggingOut(true);

      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Unable to sign out.");
      }

      window.location.href = "/login";
    } catch (error) {
      console.error("Logout error:", error);
      alert("Unable to sign out. Please try again.");
      setLoggingOut(false);
    }
  }

  const initials = adminName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      {/* Mobile menu button */}
      <button
        onClick={() => setMobileOpen(true)}
        className="lg:hidden fixed top-4 left-4 z-50 p-3 rounded-xl bg-[#111c30] border border-slate-700 text-white"
        aria-label="Open navigation"
      >
        <Menu size={22} />
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`
          fixed inset-y-0 left-0 z-50
          w-72 flex flex-col
          bg-[#0c1424]
          border-r border-slate-800
          transition-transform duration-300
          lg:translate-x-0
          ${
            mobileOpen
              ? "translate-x-0"
              : "-translate-x-full"
          }
        `}
      >
        {/* Logo */}
        <div className="p-7 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">
              <span className="text-blue-500">AI</span> Resume Analyzer
            </h2>

            <p className="text-xs text-slate-500 mt-2 tracking-widest uppercase">
              Administration Panel
            </p>
          </div>

          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden text-slate-400 hover:text-white"
            aria-label="Close navigation"
          >
            <X size={22} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-5 overflow-y-auto">
          <p className="text-xs text-slate-500 uppercase tracking-widest px-3 mb-4">
            Workspace
          </p>

          <div className="space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;

              const isActive =
                item.href === "/admin/dashboard"
                  ? pathname === item.href
                  : false;

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`
                    flex items-center gap-3
                    px-4 py-3.5 rounded-xl
                    text-sm font-medium
                    transition-all duration-200
                    ${
                      isActive
                        ? "bg-blue-600/15 text-blue-400 border border-blue-500/20"
                        : "text-slate-400 hover:bg-slate-800 hover:text-white"
                    }
                  `}
                >
                  <Icon size={19} />
                  {item.name}
                </Link>
              );
            })}
          </div>
        </nav>

        {/* Admin profile */}
        <div className="p-5 border-t border-slate-800">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-white font-bold">
              {initials || "A"}
            </div>

            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate">
                {adminName}
              </p>

              <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                <ShieldCheck size={13} className="text-blue-400" />
                System Administrator
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/10 transition disabled:opacity-50"
          >
            <LogOut size={18} />
            {loggingOut ? "Signing out..." : "Sign out"}
          </button>
        </div>
      </aside>
    </>
  );
}
