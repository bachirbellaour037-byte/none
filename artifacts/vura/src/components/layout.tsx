import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { Home, Search, ShoppingCart, User } from "lucide-react";
import { usePreferences } from "@/hooks/use-preferences";
import { useGetCart } from "@workspace/api-client-react";
import { useUser } from "@clerk/react";

export function Layout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const { t } = usePreferences();
  const { isSignedIn } = useUser();
  const { data: cart } = useGetCart({ query: { enabled: !!isSignedIn } });

  const navItems = [
    { icon: Home, label: t("home"), href: isSignedIn ? "/home" : "/" },
    { icon: Search, label: t("search"), href: "/search" },
    { icon: ShoppingCart, label: t("cart"), href: "/cart", badge: cart?.itemCount || 0 },
    { icon: User, label: t("account"), href: "/account" },
  ];

  return (
    <div className="min-h-[100dvh] bg-gray-50 pb-16 flex flex-col font-sans">
      <main className="flex-1 w-full max-w-lg mx-auto bg-white shadow-sm relative min-h-[100dvh]">
        {children}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50">
        <div className="max-w-lg mx-auto flex justify-around items-center h-16">
          {navItems.map((item) => {
            const isActive = location === item.href;
            return (
              <Link key={item.href} href={item.href} className={`flex flex-col items-center justify-center w-full h-full relative ${isActive ? "text-yellow-500" : "text-gray-500 hover:text-gray-900"}`}>
                <div className="relative">
                  <item.icon className="w-6 h-6" strokeWidth={isActive ? 2.5 : 2} />
                  {item.badge > 0 && (
                    <span className="absolute -top-1 -right-2 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-4 text-center">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span className="text-[10px] font-medium mt-1">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
