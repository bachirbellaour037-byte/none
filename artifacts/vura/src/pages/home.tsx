import { useGetFeaturedProducts, useGetTrendingProducts } from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { ProductCard } from "@/components/product-card";
import { usePreferences } from "@/hooks/use-preferences";
import { Link } from "wouter";

export default function Home() {
  const { t } = usePreferences();
  const { data: featuredProducts, isLoading: featuredLoading } = useGetFeaturedProducts({ limit: 4 });
  const { data: trendingProducts, isLoading: trendingLoading } = useGetTrendingProducts({ limit: 6 });

  return (
    <Layout>
      <header className="px-4 py-3 bg-yellow-400 sticky top-0 z-10 flex justify-between items-center shadow-sm">
        <h1 className="text-2xl font-black tracking-tight text-gray-900">Vura</h1>
      </header>
      
      <div className="px-4 py-6 space-y-8">
        <section className="bg-yellow-400/10 rounded-2xl p-6 text-center shadow-sm border border-yellow-200">
          <h2 className="text-2xl font-black text-gray-900 mb-1 tracking-tight">{t("deals")}</h2>
          <p className="text-sm text-gray-700 font-medium">{t("deals_desc")}</p>
        </section>

        <section>
          <div className="flex justify-between items-end mb-4">
            <h2 className="text-xl font-bold tracking-tight text-gray-900">{t("featured")}</h2>
            <Link href="/search" className="text-sm font-semibold text-yellow-600">See all</Link>
          </div>
          {featuredLoading ? (
            <div className="grid grid-cols-2 gap-3">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="h-64 bg-gray-100 animate-pulse rounded-xl" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {featuredProducts?.map(p => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </section>

        <section>
          <h2 className="text-xl font-bold tracking-tight text-gray-900 mb-4">{t("trending")}</h2>
          {trendingLoading ? (
            <div className="grid grid-cols-2 gap-3">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="h-64 bg-gray-100 animate-pulse rounded-xl" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {trendingProducts?.map(p => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </section>
      </div>
    </Layout>
  );
}
