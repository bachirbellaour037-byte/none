import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AdminLayout } from "@/components/layout";
import { Plus, Trash2, Star, Edit2, X, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

function apiFetch(path: string, options?: RequestInit) {
  return fetch(`/api${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  }).then(async (r) => {
    if (!r.ok) throw new Error(await r.text());
    if (r.status === 204) return null;
    return r.json();
  });
}

interface Product {
  id: number;
  name: string;
  nameAr: string | null;
  nameFr: string | null;
  description: string | null;
  descriptionAr: string | null;
  descriptionFr: string | null;
  price: number;
  originalPrice: number | null;
  imageUrl: string;
  categoryId: number;
  categoryName: string | null;
  stock: number;
  featured: boolean;
  freeShipping: boolean;
  shippingCost: number;
  soldCount: number;
  rating: number;
  createdAt: string;
}

interface Category { id: number; name: string; }

const BLANK_FORM = {
  name: "", nameAr: "", nameFr: "",
  description: "", descriptionAr: "", descriptionFr: "",
  price: "", originalPrice: "",
  imageUrl: "", categoryId: "",
  stock: "100", shippingCost: "0",
  freeShipping: false, featured: false,
};

function AddProductModal({ onClose, categories }: { onClose: () => void; categories: Category[] }) {
  const [form, setForm] = useState(BLANK_FORM);
  const [tab, setTab] = useState<"en" | "ar" | "fr">("en");
  const qc = useQueryClient();
  const { toast } = useToast();

  const create = useMutation({
    mutationFn: (body: object) =>
      apiFetch("/admin/products", { method: "POST", body: JSON.stringify(body) }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-products"] });
      qc.invalidateQueries({ queryKey: ["admin-stats"] });
      toast({ title: "Product created!" });
      onClose();
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const f = (k: keyof typeof BLANK_FORM) => (
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm((p) => ({ ...p, [k]: e.target.value }))
  );

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name || !form.price || !form.imageUrl || !form.categoryId) {
      toast({ title: "Fill required fields", variant: "destructive" }); return;
    }
    create.mutate({
      name: form.name, nameAr: form.nameAr || undefined, nameFr: form.nameFr || undefined,
      description: form.description || undefined,
      descriptionAr: form.descriptionAr || undefined,
      descriptionFr: form.descriptionFr || undefined,
      price: parseFloat(form.price),
      originalPrice: form.originalPrice ? parseFloat(form.originalPrice) : undefined,
      imageUrl: form.imageUrl,
      categoryId: parseInt(form.categoryId),
      stock: parseInt(form.stock) || 100,
      shippingCost: parseFloat(form.shippingCost) || 0,
      freeShipping: form.freeShipping,
      featured: form.featured,
    });
  }

  const inputClass = "w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400 bg-gray-50";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h3 className="font-black text-gray-900">Add New Product</h3>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-xl hover:bg-gray-100 text-gray-500">
            <X size={16} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="flex gap-1 bg-gray-100 p-1 rounded-xl w-fit">
            {(["en", "ar", "fr"] as const).map((l) => (
              <button key={l} type="button" onClick={() => setTab(l)}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${tab === l ? "bg-yellow-400 text-gray-900" : "text-gray-500 hover:text-gray-700"}`}>
                {l === "en" ? "🇺🇸 EN" : l === "ar" ? "🇸🇦 AR" : "🇫🇷 FR"}
              </button>
            ))}
          </div>

          {tab === "en" && (
            <div className="space-y-3">
              <div><label className="block text-xs font-semibold text-gray-600 mb-1">Name (EN) *</label>
                <input value={form.name} onChange={f("name")} className={inputClass} placeholder="Product name in English" required /></div>
              <div><label className="block text-xs font-semibold text-gray-600 mb-1">Description (EN)</label>
                <textarea value={form.description} onChange={f("description")} className={inputClass} rows={3} placeholder="Product description…" /></div>
            </div>
          )}
          {tab === "ar" && (
            <div className="space-y-3" dir="rtl">
              <div><label className="block text-xs font-semibold text-gray-600 mb-1">الاسم (عربي)</label>
                <input value={form.nameAr} onChange={f("nameAr")} className={inputClass} placeholder="اسم المنتج بالعربية" /></div>
              <div><label className="block text-xs font-semibold text-gray-600 mb-1">الوصف (عربي)</label>
                <textarea value={form.descriptionAr} onChange={f("descriptionAr")} className={inputClass} rows={3} placeholder="وصف المنتج…" /></div>
            </div>
          )}
          {tab === "fr" && (
            <div className="space-y-3">
              <div><label className="block text-xs font-semibold text-gray-600 mb-1">Nom (FR)</label>
                <input value={form.nameFr} onChange={f("nameFr")} className={inputClass} placeholder="Nom du produit en français" /></div>
              <div><label className="block text-xs font-semibold text-gray-600 mb-1">Description (FR)</label>
                <textarea value={form.descriptionFr} onChange={f("descriptionFr")} className={inputClass} rows={3} placeholder="Description du produit…" /></div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-xs font-semibold text-gray-600 mb-1">Price (USD) *</label>
              <input type="number" step="0.01" min="0" value={form.price} onChange={f("price")} className={inputClass} placeholder="0.00" required /></div>
            <div><label className="block text-xs font-semibold text-gray-600 mb-1">Original Price</label>
              <input type="number" step="0.01" min="0" value={form.originalPrice} onChange={f("originalPrice")} className={inputClass} placeholder="0.00" /></div>
          </div>

          <div><label className="block text-xs font-semibold text-gray-600 mb-1">Image URL *</label>
            <input type="url" value={form.imageUrl} onChange={f("imageUrl")} className={inputClass} placeholder="https://images.unsplash.com/…" required /></div>

          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-xs font-semibold text-gray-600 mb-1">Category *</label>
              <select value={form.categoryId} onChange={f("categoryId")} className={inputClass} required>
                <option value="">Select category</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select></div>
            <div><label className="block text-xs font-semibold text-gray-600 mb-1">Stock</label>
              <input type="number" min="0" value={form.stock} onChange={f("stock")} className={inputClass} /></div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-xs font-semibold text-gray-600 mb-1">Shipping Cost ($)</label>
              <input type="number" step="0.01" min="0" value={form.shippingCost} onChange={f("shippingCost")} className={inputClass} /></div>
            <div className="flex flex-col gap-2">
              <label className="flex items-center gap-2 cursor-pointer mt-5">
                <input type="checkbox" checked={form.freeShipping}
                  onChange={(e) => setForm((p) => ({ ...p, freeShipping: e.target.checked }))}
                  className="w-4 h-4 accent-yellow-400" />
                <span className="text-xs font-semibold text-gray-600">Free Shipping</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.featured}
                  onChange={(e) => setForm((p) => ({ ...p, featured: e.target.checked }))}
                  className="w-4 h-4 accent-yellow-400" />
                <span className="text-xs font-semibold text-gray-600">Featured</span>
              </label>
            </div>
          </div>

          {form.imageUrl && (
            <div className="rounded-xl overflow-hidden bg-gray-100 h-32 w-32">
              <img src={form.imageUrl} alt="preview" className="w-full h-full object-cover" onError={(e) => (e.currentTarget.style.display = "none")} />
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={create.isPending}
              className="flex-1 py-2.5 bg-yellow-400 hover:bg-yellow-500 disabled:opacity-50 text-gray-900 font-bold rounded-xl transition-colors text-sm">
              {create.isPending ? "Creating…" : "Create Product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Products() {
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState("");
  const qc = useQueryClient();
  const { toast } = useToast();

  const { data: products = [], isLoading } = useQuery<Product[]>({
    queryKey: ["admin-products"],
    queryFn: () => apiFetch("/admin/products"),
  });

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ["categories"],
    queryFn: () => apiFetch("/categories"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiFetch(`/admin/products/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-products"] });
      qc.invalidateQueries({ queryKey: ["admin-stats"] });
      toast({ title: "Product deleted" });
    },
    onError: () => toast({ title: "Delete failed", variant: "destructive" }),
  });

  const toggleFeatured = useMutation({
    mutationFn: ({ id, featured }: { id: number; featured: boolean }) =>
      apiFetch(`/admin/products/${id}`, { method: "PATCH", body: JSON.stringify({ featured }) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-products"] }),
  });

  const filtered = products.filter((p) =>
    !search || p.name.toLowerCase().includes(search.toLowerCase()) ||
    (p.categoryName ?? "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="flex-1">
            <h2 className="text-xl font-black text-gray-900">Product Manager</h2>
            <p className="text-sm text-gray-400">{products.length} products · Multilingual support</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <input type="text" placeholder="Search products…" value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-3 pr-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-400 bg-white w-44" />
            </div>
            <button onClick={() => setShowAdd(true)}
              className="flex items-center gap-2 px-4 py-2 bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-bold rounded-xl text-sm transition-colors shadow-sm">
              <Plus size={16} /> Add Product
            </button>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          {isLoading ? (
            <div className="p-12 flex justify-center">
              <div className="animate-spin w-6 h-6 border-2 border-yellow-400 border-t-transparent rounded-full" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px]">
                <thead>
                  <tr className="border-b border-gray-100">
                    {["Product", "Category", "Price", "Stock", "Rating", "Featured", "Actions"].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filtered.length === 0 ? (
                    <tr><td colSpan={7} className="px-4 py-12 text-center text-gray-400 text-sm">No products found</td></tr>
                  ) : filtered.map((p) => (
                    <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img src={p.imageUrl} alt={p.name} className="w-10 h-10 rounded-xl object-cover bg-gray-100 flex-shrink-0" />
                          <div>
                            <div className="text-sm font-semibold text-gray-900 truncate max-w-[180px]">{p.name}</div>
                            {p.nameAr && <div className="text-xs text-gray-400 truncate max-w-[180px]" dir="rtl">{p.nameAr}</div>}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-500">{p.categoryName ?? "—"}</td>
                      <td className="px-4 py-3">
                        <div className="text-sm font-bold text-gray-900">${p.price.toFixed(2)}</div>
                        {p.originalPrice && <div className="text-xs text-gray-400 line-through">${p.originalPrice.toFixed(2)}</div>}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-semibold px-2 py-1 rounded-lg ${p.stock > 10 ? "bg-green-100 text-green-800" : p.stock > 0 ? "bg-yellow-100 text-yellow-800" : "bg-red-100 text-red-800"}`}>
                          {p.stock}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1 text-xs">
                          <Star size={12} className="fill-yellow-400 text-yellow-400" />
                          <span className="font-semibold">{p.rating.toFixed(1)}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => toggleFeatured.mutate({ id: p.id, featured: !p.featured })}
                          className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${p.featured ? "bg-yellow-400 text-gray-900" : "bg-gray-100 text-gray-400 hover:bg-gray-200"}`}
                        >
                          <Star size={14} className={p.featured ? "fill-current" : ""} />
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => { if (confirm(`Delete "${p.name}"?`)) deleteMutation.mutate(p.id); }}
                          disabled={deleteMutation.isPending}
                          className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {showAdd && <AddProductModal onClose={() => setShowAdd(false)} categories={categories} />}
    </AdminLayout>
  );
}
