import { useGetFeaturedProducts, useGetTrendingProducts, useListCategories } from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { ProductCard } from "@/components/product-card";
import { usePreferences } from "@/hooks/use-preferences";
import { Link } from "wouter";
import { ArrowRight, Zap, ShieldCheck, Truck } from "lucide-react";

export default function Home() {
  const { t, language } = usePreferences();
  const { data: featuredProducts, isLoading: featuredLoading } = useGetFeaturedProducts({ limit: 8 });
  const { data: trendingProducts, isLoading: trendingLoading } = useGetTrendingProducts({ limit: 10 });
  const { data: categories } = useListCategories();

  const getCategoryName = (c: { name: string; nameAr?: string | null; nameFr?: string | null }) => {
    if (language === "ar" && c.nameAr) return c.nameAr;
    if (language === "fr" && c.nameFr) return c.nameFr;
    return c.name;
  };

  const categoryEmojis: Record<string, string> = {
    electronics: "📱", fashion: "👗", "home-garden": "🏡", sports: "⚽",
    beauty: "💄", "toys-kids": "🧸", automotive: "🚗", food: "🍎",
  };

  return (
    <Layout>
      {/* Hero Banner */}
      <section className="rounded-2xl overflow-hidden bg-gradient-to-r from-yellow-400 via-yellow-300 to-yellow-200 mb-8 relative">
        <div className="px-10 py-14 max-w-2xl">
          <p className="text-gray-700 font-semibold text-sm uppercase tracking-widest mb-2">Global Marketplace</p>
          <h1 className="text-5xl font-black text-gray-900 leading-tight mb-4">
            {t("deals")}
          </h1>
          <p className="text-gray-700 text-lg mb-8">{t("deals_desc")}</p>
          <Link
            href="/search"
            className="inline-flex items-center gap-2 bg-gray-900 text-yellow-400 font-bold px-7 py-3.5 rounded-full hover:bg-gray-800 transition-colors text-sm"
          >
            Shop Now <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="absolute right-0 bottom-0 text-[180px] opacity-10 select-none leading-none">🛍️</div>
      </section>

      {/* Trust Badges */}
      <section className="grid grid-cols-3 gap-4 mb-10">
        {[
          { icon: Truck, title: "Free Shipping", desc: "On orders over $25" },
          { icon: ShieldCheck, title: "Secure Payment", desc: "100% protected" },
          { icon: Zap, title: "Fast Delivery", desc: "7-14 days worldwide" },
        ].map(({ icon: Icon, title, desc }) => (
          <div key={title} className="bg-white rounded-xl p-4 flex items-center gap-3 border border-gray-100 shadow-sm">
            <div className="w-10 h-10 bg-yellow-50 rounded-full flex items-center justify-center shrink-0">
              <Icon className="w-5 h-5 text-yellow-500" />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-900">{title}</p>
              <p className="text-xs text-gray-500">{desc}</p>
            </div>
          </div>
        ))}
      </section>

      {/* Categories */}
      {categories && categories.length > 0 && (
        <section className="mb-10">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-black text-gray-900">Shop by Category</h2>
            <Link href="/search" className="text-sm font-semibold text-yellow-600 hover:text-yellow-700 flex items-center gap-1">
              All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-4 md:grid-cols-8 gap-3">
            {categories.map((c) => (
              <Link
                key={c.slug}
                href={`/search?category=${c.slug}`}
                className="bg-white border border-gray-100 rounded-xl p-3 flex flex-col items-center gap-2 shadow-sm hover:shadow-md hover:border-yellow-300 transition-all group text-center"
              >
                <span className="text-3xl">{categoryEmojis[c.slug] || "📦"}</span>
                <span className="text-xs font-semibold text-gray-700 group-hover:text-gray-900 leading-tight">
                  {getCategoryName(c)}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured Products */}
      <section className="mb-10">
        <div className="flex justify-between items-center mb-5">
          <h2 className="text-2xl font-black text-gray-900">{t("featured")}</h2>
          <Link href="/search" className="text-sm font-semibold text-yellow-600 hover:text-yellow-700 flex items-center gap-1">
            See all <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        {featuredLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="h-72 bg-gray-100 animate-pulse rounded-xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {featuredProducts?.map(p => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>

      {/* Trending Products */}
      <section className="mb-6">
        <div className="flex justify-between items-center mb-5">
          <h2 className="text-2xl font-black text-gray-900">{t("trending")}</h2>
          <Link href="/search?sort=popular" className="text-sm font-semibold text-yellow-600 hover:text-yellow-700 flex items-center gap-1">
            See all <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        {trendingLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="h-72 bg-gray-100 animate-pulse rounded-xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {trendingProducts?.map(p => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>
    </Layout>
  );
}
