"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, logout, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login");
    }
  }, [user, isLoading, router]);

  if (isLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-slate-400">Loading...</div>
      </div>
    );
  }

  const navItems = [
    { href: "/dashboard/payouts", label: "Payouts" },
    { href: "/dashboard/vendors", label: "Vendors" },
  ];

  return (
    <div className="min-h-screen">
      <nav className="bg-white/[0.04] border-b border-white/10 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-14">
            <div className="flex items-center space-x-8">
              <span className="glow-text text-lg font-bold tracking-tight">PayoutMgmt</span>
              <div className="flex space-x-1">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      pathname.startsWith(item.href)
                        ? "bg-blue-500/10 text-blue-300"
                        : "text-slate-300 hover:text-slate-50 hover:bg-white/[0.06]"
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-sm">
                <span className="text-slate-300">{user.name}</span>
                <span className="ml-2 px-2 py-0.5 bg-white/[0.06] text-slate-200 text-xs font-medium rounded">
                  {user.role}
                </span>
              </div>
              <button
                onClick={logout}
                className="text-sm text-slate-400 hover:text-slate-200 transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">{children}</main>
    </div>
  );
}
