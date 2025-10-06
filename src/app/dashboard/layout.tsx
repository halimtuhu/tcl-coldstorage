"use client";

import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<{ email: string; role: string } | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");

    if (!token || !role) {
      router.push("/login");
      return;
    }

    // Decode JWT to get user info (simplified, in production use proper JWT decode)
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      setUser({ email: payload.email, role: payload.role });
    } catch {
      router.push("/login");
    }
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    // Clear cookie
    document.cookie = "token=; path=/; max-age=0";
    router.push("/login");
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p>Loading...</p>
      </div>
    );
  }

  // Navigation items based on role
  const getNavItems = () => {
    const role = user.role;

    if (role === "ADMIN") {
      return [
        {
          label: "Dashboard",
          href: "/dashboard/admin",
        },
        {
          label: "Warehouses",
          href: "/dashboard/admin/warehouses",
        },
        {
          label: "Locations",
          href: "/dashboard/admin/locations",
        },
        {
          label: "Products",
          href: "/dashboard/admin/products",
        },
        {
          label: "Receiving",
          href: "/dashboard/manager/receiving",
        },
        {
          label: "Put Away",
          href: "/dashboard/manager/put-away",
        },
        {
          label: "Stock",
          href: "/dashboard/admin/stock",
        },
        {
          label: "Users",
          href: "/dashboard/admin/users",
        },
      ];
    }

    if (role === "MANAGER") {
      return [
        {
          label: "Dashboard",
          href: "/dashboard/manager",
        },
        {
          label: "Receiving",
          href: "/dashboard/manager/receiving",
        },
        {
          label: "Put Away",
          href: "/dashboard/manager/put-away",
        },
        {
          label: "Stock",
          href: "/dashboard/manager/stock",
        },
      ];
    }

    if (role === "VIEWER") {
      return [
        {
          label: "Dashboard",
          href: "/dashboard/viewer",
        },
        {
          label: "Stock",
          href: "/dashboard/viewer/stock",
        },
      ];
    }

    return [];
  };

  const navItems = getNavItems();

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 min-h-screen">
        <div className="p-6">
          <h1 className="text-xl font-bold text-gray-900">
            WMS Cold Storage
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            {user.email}
          </p>
          <p className="text-xs font-medium text-blue-600 mt-1">
            {user.role}
          </p>
        </div>

        <nav className="px-4 pb-4">
          <ul className="space-y-1">
            {navItems.map((item) => {
              // Exact match for Dashboard, prefix match for others
              const isActive = item.label === "Dashboard"
                ? pathname === item.href
                : pathname === item.href || pathname.startsWith(item.href + '/');
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`block px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-blue-50 text-blue-700"
                        : "text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="absolute bottom-0 w-64 p-4 border-t border-gray-200">
          <button
            onClick={handleLogout}
            className="w-full px-4 py-2 text-sm font-medium text-red-600 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors"
          >
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 shadow-sm">
          <div className="px-8 py-4">
            <h2 className="text-lg font-semibold text-gray-900">
              {navItems.find(item => pathname.startsWith(item.href))?.label || "Dashboard"}
            </h2>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-8 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
