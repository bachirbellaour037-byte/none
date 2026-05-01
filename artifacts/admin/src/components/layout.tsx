import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useUser, useClerk } from "@clerk/react";
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Truck,
  User,
  Menu,
  X,
  LogOut,
  Bell,
  ChevronRight,
} from "lucide-react";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/orders", label: "Orders", icon: ShoppingCart },
  { href: "/products", label: "Products", icon: Package },
  { href: "/shipping", label: "Shipping Hub", icon: Truck },
  { href: "/profile", label: "Profile", icon: User },
];

function Logo() {
  return (
    <div className="flex items-center gap-2">
      <div className="w-9 h-9 bg-yellow-400 rounded-xl flex items-center justify-center shadow-sm">
        <span className="font-black text-gray-900 text-base">V</span>
      </div>
      <div>
        <div className="font-black text-gray-900 text-base leading-none">Vura</div>
        <div className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Admin</div>
      </div>
    </div>
  );
}

function NavItem({ href, label, icon: Icon, onClick }: { href: string; label: string; icon: any; onClick?: () => void }) {
  const [location] = useLocation();
  const active = location === href || (href !== "/" && location.startsWith(href));
  return (
    <Link href={href}>
      <a
        onClick={onClick}
        className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group ${
          active
            ? "bg-yellow-400 text-gray-900 shadow-sm"
            : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
        }`}
      >
        <Icon className={`w-4.5 h-4.5 flex-shrink-0 ${active ? "text-gray-900" : "text-gray-400 group-hover:text-gray-600"}`} size={18} />
        <span>{label}</span>
        {active && <ChevronRight className="ml-auto w-4 h-4 text-gray-700" />}
      </a>
    </Link>
  );
}

function Sidebar({ onClose }: { onClose?: () => void }) {
  const { user } = useUser();
  const { signOut } = useClerk();
  return (
    <div className="flex flex-col h-full bg-white border-r border-gray-100">
      <div className="p-5 border-b border-gray-100">
        <Logo />
      </div>
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => (
          <NavItem key={item.href} {...item} onClick={onClose} />
        ))}
      </nav>
      <div className="p-4 border-t border-gray-100">
        <div className="flex items-center gap-3 px-3 py-2 mb-2">
          <div className="w-8 h-8 rounded-full bg-yellow-400 flex items-center justify-center text-gray-900 font-bold text-sm flex-shrink-0">
            {user?.firstName?.[0] ?? "H"}
          </div>
          <div className="min-w-0">
            <div className="text-sm font-semibold text-gray-900 truncate">{user?.firstName ?? "Hassan"}</div>
            <div className="text-xs text-gray-400 truncate">{user?.primaryEmailAddress?.emailAddress}</div>
          </div>
        </div>
        <button
          onClick={() => signOut()}
          className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
        >
          <LogOut size={16} />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
}

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [location] = useLocation();
  const { user } = useUser();

  const currentPage = navItems.find((i) => location === i.href || (i.href !== "/" && location.startsWith(i.href)));

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <aside className="hidden md:flex md:flex-col md:w-60 flex-shrink-0">
        <Sidebar />
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <div className="fixed inset-0 bg-black/30 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <div className="relative z-50 flex flex-col w-72 h-full">
            <button
              onClick={() => setSidebarOpen(false)}
              className="absolute top-4 right-4 z-10 w-8 h-8 flex items-center justify-center text-gray-500 hover:text-gray-900"
            >
              <X size={20} />
            </button>
            <Sidebar onClose={() => setSidebarOpen(false)} />
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="bg-white border-b border-gray-100 px-4 md:px-6 py-3 flex items-center gap-4 flex-shrink-0">
          <button
            onClick={() => setSidebarOpen(true)}
            className="md:hidden w-9 h-9 flex items-center justify-center rounded-xl hover:bg-gray-100 text-gray-500"
          >
            <Menu size={20} />
          </button>
          <div className="flex-1">
            <h1 className="text-base font-bold text-gray-900">{currentPage?.label ?? "Admin"}</h1>
            <p className="text-xs text-gray-400 hidden sm:block">Vura Store Management</p>
          </div>
          <div className="flex items-center gap-2">
            <button className="w-9 h-9 flex items-center justify-center rounded-xl hover:bg-gray-100 text-gray-500 relative">
              <Bell size={18} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-yellow-400 rounded-full" />
            </button>
            <div className="flex items-center gap-2 pl-2">
              <div className="w-8 h-8 rounded-full bg-yellow-400 flex items-center justify-center text-gray-900 font-bold text-sm">
                {user?.firstName?.[0] ?? "H"}
              </div>
              <span className="text-sm font-semibold text-gray-900 hidden sm:block">{user?.firstName ?? "Hassan"}</span>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
