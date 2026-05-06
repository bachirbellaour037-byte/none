import { ReactNode, useState } from "react";
import { Link, useLocation } from "wouter";
import { ShoppingCart, User, Search as SearchIcon, Globe, Package } from "lucide-react";
import { usePreferences } from "@/hooks/use-preferences";
import { useGetCart, useListCategories } from "@workspace/api-client-react";
import { useUser } from "@clerk/react";

export function Layout({ children }: { children: ReactNode }) {
  const [, setLocation] = useLocation();
  const { t, language } = usePreferences();
  const { isSignedIn } = useUser();
  const { data: cart } = useGetCart({ query: { enabled: !!isSignedIn } });
  const { data: categories } = useListCategories();
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setLocation(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
  };

  const getCategoryName = (c: { name: string; nameAr?: string | null; nameFr?: string | null }) => {
    if (language === "ar" && c.nameAr) return c.nameAr;
    if (language === "fr" && c.nameFr) return c.nameFr;
    return c.name;
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      {/* Top Header */}
      <header className="bg-yellow-400 sticky top-0 z-50 shadow-md">
        <div className="max-w-[1400px] mx-auto px-6 py-3 flex items-center gap-5">
          <Link href={isSignedIn ? "/home" : "/"}>
            <span className="text-3xl font-black text-gray-900 tracking-tight shrink-0 hover:opacity-80 transition-opacity">
              Vura
            </span>
          </Link>

          <form onSubmit={handleSearch} className="flex-1 max-w-2xl">
            <div className="flex shadow-sm">
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t("search_placeholder")}
                className="flex-1 pl-4 pr-3 py-2.5 rounded-l-lg text-sm border-0 outline-none bg-white text-gray-900 placeholder-gray-400"
              />
              <button
                type="submit"
                className="bg-gray-900 text-yellow-400 px-5 py-2.5 rounded-r-lg hover:bg-gray-800 transition-colors flex items-center gap-2"
              >
                <SearchIcon className="w-4 h-4" />
                <span className="text-sm font-semibold hidden sm:inline">Search</span>
              </button>
            </div>
          </form>

          <nav className="flex items-center gap-5 shrink-0">
            {isSignedIn ? (
              <Link href="/orders" className="flex flex-col items-center text-gray-900 hover:text-gray-700 transition-colors">
                <Package className="w-6 h-6" />
                <span className="text-[11px] font-semibold mt-0.5">{t("orders")}</span>
              </Link>
            ) : null}
            <Link href="/cart" className="flex flex-col items-center text-gray-900 hover:text-gray-700 transition-colors relative">
              <div className="relative">
                <ShoppingCart className="w-6 h-6" />
                {(cart?.itemCount || 0) > 0 && (
                  <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-4 text-center leading-none">
                    {cart?.itemCount}
                  </span>
                )}
              </div>
              <span className="text-[11px] font-semibold mt-0.5">{t("cart")}</span>
            </Link>
            <Link href="/account" className="flex flex-col items-center text-gray-900 hover:text-gray-700 transition-colors">
              <User className="w-6 h-6" />
              <span className="text-[11px] font-semibold mt-0.5">
                {isSignedIn ? t("account") : "Sign In"}
              </span>
            </Link>
          </nav>
        </div>

        {/* Category Nav Strip */}
        <div className="bg-gray-900">
          <div className="max-w-[1400px] mx-auto px-6">
            <nav className="flex items-center gap-1 h-9 overflow-x-auto scrollbar-hide">
              <Link
                href="/search"
                className="text-[13px] font-medium text-gray-300 hover:text-yellow-400 transition-colors whitespace-nowrap px-3 py-1 rounded hover:bg-white/5"
              >
                {t("all_categories")}
              </Link>
              {categories?.map((c) => (
                <Link
                  key={c.slug}
                  href={`/search?category=${c.slug}`}
                  className="text-[13px] font-medium text-gray-300 hover:text-yellow-400 transition-colors whitespace-nowrap px-3 py-1 rounded hover:bg-white/5"
                >
                  {getCategoryName(c)}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-[1400px] mx-auto px-6 py-6">
        {children}
      </main>

      <footer className="bg-gray-900 text-gray-400 mt-10">
        <div className="max-w-[1400px] mx-auto px-6 py-10">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <h3 className="text-white text-xl font-black mb-3">Vura</h3>
              <p className="text-sm leading-relaxed">Global marketplace with the best deals from around the world.</p>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-3">Shop</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="/search" className="hover:text-yellow-400 transition-colors">{t("all_categories")}</Link></li>
                <li><Link href="/search?sort=popular" className="hover:text-yellow-400 transition-colors">{t("trending")}</Link></li>
                <li><Link href="/search" className="hover:text-yellow-400 transition-colors">{t("featured")}</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-3">Account</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="/account" className="hover:text-yellow-400 transition-colors">{t("account")}</Link></li>
                <li><Link href="/orders" className="hover:text-yellow-400 transition-colors">{t("orders")}</Link></li>
                <li><Link href="/cart" className="hover:text-yellow-400 transition-colors">{t("cart")}</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-3">Language & Currency</h4>
              <Link href="/account" className="inline-flex items-center gap-2 text-sm hover:text-yellow-400 transition-colors">
                <Globe className="w-4 h-4" />
                Preferences
              </Link>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-6 text-center text-sm">
            © 2026 Vura. All rights reserved. Global E-commerce Platform.
          </div>
        </div>
      </footer>
    </div>
  );
}
