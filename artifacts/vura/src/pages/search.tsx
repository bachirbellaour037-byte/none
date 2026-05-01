import { useState } from "react";
import { Layout } from "@/components/layout";
import { ProductCard } from "@/components/product-card";
import { usePreferences } from "@/hooks/use-preferences";
import { useListProducts, useListCategories, ListProductsSort } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Search as SearchIcon, Filter, X } from "lucide-react";
import { useDebounce } from "@/hooks/use-debounce";

export default function Search() {
  const { t, language } = usePreferences();
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [category, setCategory] = useState<string>("");
  const [sort, setSort] = useState<ListProductsSort>("popular");
  const [showFilters, setShowFilters] = useState(false);

  const { data: categories } = useListCategories();
  const { data: productsData, isLoading } = useListProducts({
    search: debouncedSearch || undefined,
    category: category || undefined,
    sort,
    limit: 20
  });

  return (
    <Layout>
      <header className="px-4 py-3 bg-white sticky top-0 z-20 border-b border-gray-100 shadow-sm flex flex-col gap-3">
        <div className="relative">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("search_placeholder")} 
            className="pl-9 pr-10 bg-gray-50 border-transparent focus-visible:ring-yellow-400 rounded-full h-10"
          />
          {search && (
            <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2">
              <X className="w-4 h-4 text-gray-400" />
            </button>
          )}
        </div>
        
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          <button 
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium shrink-0 transition-colors ${
              showFilters ? "bg-yellow-400 text-gray-900" : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            <Filter className="w-3.5 h-3.5" />
            {t("sort_by")}
          </button>
          
          <button 
            onClick={() => setCategory("")}
            className={`px-3 py-1.5 rounded-full text-sm font-medium shrink-0 transition-colors ${
              !category ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            {t("all_categories")}
          </button>
          
          {categories?.map(c => {
            const name = language === "ar" && c.nameAr ? c.nameAr : 
                         language === "fr" && c.nameFr ? c.nameFr : 
                         c.name;
            return (
              <button 
                key={c.slug}
                onClick={() => setCategory(c.slug)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium shrink-0 transition-colors ${
                  category === c.slug ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {name}
              </button>
            )
          })}
        </div>
      </header>

      {showFilters && (
        <div className="p-4 bg-gray-50 border-b border-gray-100">
          <p className="text-sm font-bold text-gray-900 mb-2">{t("sort_by")}</p>
          <div className="flex flex-wrap gap-2">
            {[
              { value: "popular", label: t("popular") },
              { value: "newest", label: t("newest") },
              { value: "price_asc", label: t("price_asc") },
              { value: "price_desc", label: t("price_desc") },
              { value: "rating", label: t("rating") },
            ].map(s => (
              <button
                key={s.value}
                onClick={() => setSort(s.value as ListProductsSort)}
                className={`px-3 py-1.5 rounded-md text-sm font-medium border ${
                  sort === s.value ? "border-yellow-400 bg-yellow-50 text-yellow-700" : "border-gray-200 bg-white text-gray-600"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      )}
      
      <div className="p-4">
        {isLoading ? (
          <div className="grid grid-cols-2 gap-3">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="h-64 bg-gray-100 animate-pulse rounded-xl" />
            ))}
          </div>
        ) : productsData?.products.length === 0 ? (
          <div className="py-20 text-center text-gray-500">
            <SearchIcon className="w-12 h-12 mx-auto text-gray-300 mb-3" />
            <p>No products found</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {productsData?.products.map(p => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
