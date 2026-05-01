import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AdminLayout } from "@/components/layout";
import { Truck, Package, CheckCircle, Clock, Search } from "lucide-react";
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

interface AdminOrder {
  id: number;
  status: string;
  total: number;
  shippingCountry: string;
  shippingAddress: string | null;
  trackingNumber: string | null;
  customerEmail: string | null;
  customerName: string | null;
  createdAt: string;
  items: { productName: string; quantity: number }[];
}

const CARRIERS = [
  { value: "dhl", label: "DHL Express", emoji: "🔴" },
  { value: "fedex", label: "FedEx", emoji: "🟣" },
  { value: "ups", label: "UPS", emoji: "🟤" },
  { value: "aramex", label: "Aramex", emoji: "🟠" },
  { value: "aliexpress_standard", label: "AliExpress Standard", emoji: "🔶" },
  { value: "aliexpress_economy", label: "AliExpress Economy", emoji: "🔷" },
  { value: "china_post", label: "China Post ePacket", emoji: "🇨🇳" },
  { value: "usps", label: "USPS", emoji: "🇺🇸" },
  { value: "royal_mail", label: "Royal Mail", emoji: "🇬🇧" },
  { value: "la_poste", label: "La Poste", emoji: "🇫🇷" },
  { value: "colissimo", label: "Colissimo", emoji: "📮" },
  { value: "algerie_poste", label: "Algérie Poste", emoji: "🇩🇿" },
];

const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-blue-100 text-blue-800",
  shipped: "bg-purple-100 text-purple-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

function ShippingRow({ order }: { order: AdminOrder }) {
  const [tracking, setTracking] = useState(order.trackingNumber ?? "");
  const [carrier, setCarrier] = useState("dhl");
  const qc = useQueryClient();
  const { toast } = useToast();

  const update = useMutation({
    mutationFn: (body: { trackingNumber?: string; status?: string }) =>
      apiFetch(`/admin/orders/${order.id}`, { method: "PATCH", body: JSON.stringify(body) }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-orders"] });
      toast({ title: "Shipping updated", description: `Order #${order.id} saved.` });
    },
    onError: () => toast({ title: "Update failed", variant: "destructive" }),
  });

  const hasTracking = !!order.trackingNumber;

  return (
    <tr className="hover:bg-gray-50 transition-colors">
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-gray-700">#{order.id}</span>
          {hasTracking && <CheckCircle size={14} className="text-green-500" />}
        </div>
      </td>
      <td className="px-4 py-3">
        <div className="text-sm font-semibold text-gray-900 truncate max-w-[140px]">
          {order.customerName ?? order.customerEmail ?? "Guest"}
        </div>
      </td>
      <td className="px-4 py-3">
        <div className="text-xs text-gray-500 max-w-[140px] truncate">
          {order.items.map((i) => `${i.productName} ×${i.quantity}`).join(", ")}
        </div>
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-1 text-xs text-gray-600">
          <span className="text-lg">{["🇺🇸","🇬🇧","🇫🇷","🇩🇿","🇸🇦","🇦🇪","🇲🇦","🇹🇳","🇩🇪","🇨🇦","🇦🇺","🇨🇳"][Math.abs(order.id) % 12]}</span>
          {order.shippingCountry}
        </div>
      </td>
      <td className="px-4 py-3">
        <span className={`text-xs font-semibold px-2 py-1 rounded-lg ${statusColors[order.status] ?? "bg-gray-100 text-gray-600"}`}>
          {order.status}
        </span>
      </td>
      <td className="px-4 py-3">
        <select
          value={carrier}
          onChange={(e) => setCarrier(e.target.value)}
          className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-yellow-400 bg-gray-50 max-w-[140px]"
        >
          {CARRIERS.map((c) => (
            <option key={c.value} value={c.value}>{c.emoji} {c.label}</option>
          ))}
        </select>
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-1.5">
          <input
            type="text"
            value={tracking}
            onChange={(e) => setTracking(e.target.value)}
            placeholder={hasTracking ? order.trackingNumber! : "Enter tracking #"}
            className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 w-32 focus:outline-none focus:ring-2 focus:ring-yellow-400 bg-gray-50"
          />
          <button
            onClick={() => update.mutate({ trackingNumber: tracking, status: "shipped" })}
            disabled={update.isPending || (!tracking && !order.trackingNumber)}
            className="px-3 py-1.5 bg-yellow-400 hover:bg-yellow-500 disabled:opacity-40 text-gray-900 text-xs font-bold rounded-lg transition-colors flex items-center gap-1"
          >
            {update.isPending ? "…" : <><Truck size={12} /> Ship</>}
          </button>
        </div>
      </td>
      <td className="px-4 py-3">
        <button
          onClick={() => update.mutate({ status: "delivered" })}
          disabled={update.isPending || order.status === "delivered"}
          className="px-2 py-1.5 bg-green-100 hover:bg-green-200 disabled:opacity-40 text-green-800 text-xs font-bold rounded-lg transition-colors flex items-center gap-1"
        >
          <CheckCircle size={12} /> Delivered
        </button>
      </td>
    </tr>
  );
}

export default function Shipping() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"unshipped" | "all" | "shipped">("unshipped");

  const { data: orders = [], isLoading } = useQuery<AdminOrder[]>({
    queryKey: ["admin-orders"],
    queryFn: () => apiFetch("/admin/orders"),
    refetchInterval: 15_000,
  });

  const filtered = orders.filter((o) => {
    const matchSearch = !search ||
      String(o.id).includes(search) ||
      (o.customerEmail ?? "").toLowerCase().includes(search.toLowerCase());
    const matchFilter =
      filter === "all" ||
      (filter === "unshipped" && !["shipped", "delivered", "cancelled"].includes(o.status)) ||
      (filter === "shipped" && ["shipped", "delivered"].includes(o.status));
    return matchSearch && matchFilter;
  });

  const stats = {
    pending: orders.filter((o) => o.status === "pending").length,
    confirmed: orders.filter((o) => o.status === "confirmed").length,
    shipped: orders.filter((o) => o.status === "shipped").length,
    delivered: orders.filter((o) => o.status === "delivered").length,
  };

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div>
          <h2 className="text-xl font-black text-gray-900">Shipping Hub</h2>
          <p className="text-sm text-gray-400">Manage tracking numbers and shipment status</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Pending", count: stats.pending, icon: Clock, color: "bg-yellow-50 border-yellow-200", text: "text-yellow-700" },
            { label: "Confirmed", count: stats.confirmed, icon: Package, color: "bg-blue-50 border-blue-200", text: "text-blue-700" },
            { label: "Shipped", count: stats.shipped, icon: Truck, color: "bg-purple-50 border-purple-200", text: "text-purple-700" },
            { label: "Delivered", count: stats.delivered, icon: CheckCircle, color: "bg-green-50 border-green-200", text: "text-green-700" },
          ].map(({ label, count, icon: Icon, color, text }) => (
            <div key={label} className={`rounded-2xl border p-4 ${color}`}>
              <div className="flex items-center gap-2">
                <Icon size={16} className={text} />
                <span className={`text-xs font-bold uppercase tracking-wide ${text}`}>{label}</span>
              </div>
              <p className={`text-3xl font-black mt-2 ${text}`}>{count}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1 max-w-xs">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text" placeholder="Search by order # or customer…"
              value={search} onChange={(e) => setSearch(e.target.value)}
              className="pl-8 pr-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-400 bg-white w-full"
            />
          </div>
          <div className="flex gap-1 bg-gray-100 p-1 rounded-xl">
            {(["unshipped", "all", "shipped"] as const).map((f) => (
              <button key={f} onClick={() => setFilter(f)}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${filter === f ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}>
                {f === "unshipped" ? "To Ship" : f === "all" ? "All" : "Shipped"}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          {isLoading ? (
            <div className="p-12 flex justify-center">
              <div className="animate-spin w-6 h-6 border-2 border-yellow-400 border-t-transparent rounded-full" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px]">
                <thead>
                  <tr className="border-b border-gray-100">
                    {["Order", "Customer", "Items", "Country", "Status", "Carrier", "Tracking #", "Mark"].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filtered.length === 0 ? (
                    <tr><td colSpan={8} className="px-4 py-12 text-center text-gray-400 text-sm">No orders match your filter</td></tr>
                  ) : filtered.map((order) => (
                    <ShippingRow key={order.id} order={order} />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
