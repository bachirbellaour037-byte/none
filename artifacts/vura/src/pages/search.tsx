import { useState, useEffect } from "react";
import { Layout } from "@/components/layout";
import { ProductCard } from "@/components/product-card";
import { usePreferences } from "@/hooks/use-preferences";
import { useListProducts, useListCategories, ListProductsSort } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Search as SearchIcon, X, SlidersHorizontal } from "lucide-react";
import { useDebounce } from "@/hooks/use-debounce";

export default function Search() {
  const { t, language } = usePreferences();

  const urlParams = new URLSearchParams(window.location.search);
  const [search, setSearch] = useState(urlParams.get("q") || "");
  const [category, setCategory] = useState(urlParams.get("category") || "");
  const [sort, setSort] = useState<ListProductsSort>((urlParams.get("sort") as ListProductsSort) || "popular");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  const debouncedSearch = useDebounce(search, 300);

  const { data: categories } = useListCategories();
  const { data: productsData, isLoading } = useListProducts({
    search: debouncedSearch || undefined,
    category: category || undefined,
    sort,
    minPrice: minPrice ? Number(minPrice) : undefined,
    maxPrice: maxPrice ? Number(maxPrice) : undefined,
    limit: 40,
  });

  const getCategoryName = (c: { name: string; nameAr?: string | null; nameFr?: string | null }) => {
    if (language === "ar" && c.nameAr) return c.nameAr;
    if (language === "fr" && c.nameFr) return c.nameFr;
    return c.name;
  };

  const sortOptions: { value: ListProductsSort; label: string }[] = [
    { value: "popular", label: t("popular") },
    { value: "newest", label: t("newest") },
    { value: "price_asc", label: t("price_asc") },
    { value: "price_desc", label: t("price_desc") },
    { value: "rating", label: t("rating") },
  ];

  return (
    <Layout>
      <div className="flex gap-6">
        {/* Sidebar Filters */}
        <aside className="w-56 shrink-0 hidden md:block">
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden sticky top-[105px]">
            <div className="p-4 border-b border-gray-100 flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-gray-500" />
              <h3 className="font-bold text-gray-900 text-sm">Filters</h3>
            </div>

            {/* Sort */}
            <div className="p-4 border-b border-gray-100">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">{t("sort_by")}</p>
              <div className="space-y-1.5">
                {sortOptions.map(s => (
                  <button
                    key={s.value}
                    onClick={() => setSort(s.value)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      sort === s.value
                        ? "bg-yellow-400 text-gray-900"
                        : "text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Range */}
            <div className="p-4 border-b border-gray-100">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Price Range</p>
              <div className="space-y-2">
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
                  <Input
                    type="number"
                    placeholder="Min"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    className="pl-6 h-9 text-sm border-gray-200"
                  />
                </div>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
                  <Input
                    type="number"
                    placeholder="Max"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    className="pl-6 h-9 text-sm border-gray-200"
                  />
                </div>
              </div>
            </div>

            {/* Categories */}
            <div className="p-4">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">{t("all_categories")}</p>
              <div className="space-y-1">
                <button
                  onClick={() => setCategory("")}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    !category ? "bg-gray-900 text-white" : "text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  All Products
                </button>
                {categories?.map(c => (
                  <button
                    key={c.slug}
                    onClick={() => setCategory(c.slug)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors flex justify-between items-center ${
                      category === c.slug ? "bg-gray-900 text-white" : "text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    <span>{getCategoryName(c)}</span>
                    <span className={`text-xs ${category === c.slug ? "text-gray-300" : "text-gray-400"}`}>
                      {c.productCount}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1 min-w-0">
          {/* Search Bar + Active Filters */}
          <div className="mb-5 space-y-3">
            <div className="relative">
              <SearchIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t("search_placeholder")}
                className="pl-10 pr-10 bg-white border-gray-200 focus-visible:ring-yellow-400 h-11 text-sm shadow-sm"
              />
              {search && (
                <button onClick={() => setSearch("")} className="absolute right-3.5 top-1/2 -translate-y-1/2">
                  <X className="w-4 h-4 text-gray-400 hover:text-gray-600" />
                </button>
              )}
            </div>

            {/* Mobile category pills */}
            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide md:hidden">
              <button
                onClick={() => setCategory("")}
                className={`px-3 py-1.5 rounded-full text-sm font-medium shrink-0 transition-colors ${!category ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-700"}`}
              >
                All
              </button>
              {categories?.map(c => (
                <button
                  key={c.slug}
                  onClick={() => setCategory(c.slug)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium shrink-0 transition-colors ${category === c.slug ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-700"}`}
                >
                  {getCategoryName(c)}
                </button>
              ))}
            </div>
          </div>

          {/* Results header */}
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-gray-500">
              {isLoading ? "Searching..." : `${productsData?.total ?? 0} products found`}
              {(search || category) && (
                <button
                  onClick={() => { setSearch(""); setCategory(""); }}
                  className="ml-2 text-yellow-600 font-medium hover:underline"
                >
                  Clear filters
                </button>
              )}
            </p>
            {/* Mobile sort */}
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as ListProductsSort)}
              className="md:hidden text-sm border border-gray-200 rounded-lg px-2 py-1.5 bg-white text-gray-700"
            >
              {sortOptions.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>

          {/* Products Grid */}
          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                <div key={i} className="h-72 bg-gray-100 animate-pulse rounded-xl" />
              ))}
            </div>
          ) : productsData?.products.length === 0 ? (
            <div className="py-24 text-center">
              <SearchIcon className="w-16 h-16 mx-auto text-gray-200 mb-4" />
              <h3 className="text-lg font-bold text-gray-900 mb-1">No products found</h3>
              <p className="text-gray-500 text-sm">Try a different search term or category.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {productsData?.products.map(p => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
