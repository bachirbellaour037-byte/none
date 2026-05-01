import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AdminLayout } from "@/components/layout";
import { Search, ChevronDown, Package, RefreshCw } from "lucide-react";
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
  shippingCost: number;
  shippingCountry: string;
  shippingAddress: string | null;
  trackingNumber: string | null;
  customerEmail: string | null;
  customerName: string | null;
  createdAt: string;
  items: { id: number; productName: string; productImage: string; price: number; quantity: number }[];
}

const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
  confirmed: "bg-blue-100 text-blue-800 border-blue-200",
  shipped: "bg-purple-100 text-purple-800 border-purple-200",
  delivered: "bg-green-100 text-green-800 border-green-200",
  cancelled: "bg-red-100 text-red-800 border-red-200",
};

const STATUS_OPTIONS = ["pending", "confirmed", "shipped", "delivered", "cancelled"];

function OrderRow({ order }: { order: AdminOrder }) {
  const [tracking, setTracking] = useState(order.trackingNumber ?? "");
  const [expanded, setExpanded] = useState(false);
  const qc = useQueryClient();
  const { toast } = useToast();

  const updateMutation = useMutation({
    mutationFn: (body: { status?: string; trackingNumber?: string }) =>
      apiFetch(`/admin/orders/${order.id}`, { method: "PATCH", body: JSON.stringify(body) }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-orders"] });
      qc.invalidateQueries({ queryKey: ["admin-stats"] });
      toast({ title: "Order updated", description: `Order #${order.id} saved.` });
    },
    onError: () => toast({ title: "Update failed", variant: "destructive" }),
  });

  return (
    <>
      <tr className="hover:bg-gray-50 transition-colors">
        <td className="px-4 py-3 text-sm font-bold text-gray-700">#{order.id}</td>
        <td className="px-4 py-3">
          <div className="text-sm font-semibold text-gray-900 truncate max-w-[160px]">
            {order.customerName ?? order.customerEmail ?? "Guest"}
          </div>
          {order.customerEmail && order.customerName && (
            <div className="text-xs text-gray-400 truncate max-w-[160px]">{order.customerEmail}</div>
          )}
        </td>
        <td className="px-4 py-3">
          <button
            onClick={() => setExpanded(!expanded)}
            className="text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1"
          >
            <Package size={12} />
            {order.items.length} item{order.items.length !== 1 ? "s" : ""}
            <ChevronDown size={12} className={`transition-transform ${expanded ? "rotate-180" : ""}`} />
          </button>
        </td>
        <td className="px-4 py-3 text-sm font-bold text-gray-900">${order.total.toFixed(2)}</td>
        <td className="px-4 py-3">
          <select
            value={order.status}
            onChange={(e) => updateMutation.mutate({ status: e.target.value })}
            disabled={updateMutation.isPending}
            className={`text-xs font-semibold px-2 py-1 rounded-lg border cursor-pointer focus:outline-none focus:ring-2 focus:ring-yellow-400 ${statusColors[order.status] ?? "bg-gray-100 text-gray-600 border-gray-200"}`}
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s} className="bg-white text-gray-900 font-normal">
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </option>
            ))}
          </select>
        </td>
        <td className="px-4 py-3 text-xs text-gray-500">{order.shippingCountry}</td>
        <td className="px-4 py-3">
          <div className="flex items-center gap-1">
            <input
              type="text"
              value={tracking}
              onChange={(e) => setTracking(e.target.value)}
              placeholder="Add tracking #"
              className="text-xs border border-gray-200 rounded-lg px-2 py-1 w-32 focus:outline-none focus:ring-2 focus:ring-yellow-400 bg-gray-50"
            />
            <button
              onClick={() => updateMutation.mutate({ trackingNumber: tracking })}
              disabled={updateMutation.isPending || tracking === (order.trackingNumber ?? "")}
              className="px-2 py-1 bg-yellow-400 hover:bg-yellow-500 disabled:opacity-40 text-gray-900 text-xs font-semibold rounded-lg transition-colors"
            >
              {updateMutation.isPending ? "…" : "Save"}
            </button>
          </div>
        </td>
        <td className="px-4 py-3 text-xs text-gray-400">
          {new Date(order.createdAt).toLocaleDateString()}
        </td>
      </tr>
      {expanded && (
        <tr className="bg-gray-50">
          <td colSpan={8} className="px-8 py-3">
            <div className="space-y-1">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center gap-3 text-xs text-gray-600">
                  <img src={item.productImage} alt={item.productName} className="w-8 h-8 rounded-lg object-cover bg-gray-200" />
                  <span className="font-medium">{item.productName}</span>
                  <span className="text-gray-400">×{item.quantity}</span>
                  <span className="font-semibold text-gray-800">${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
              {order.shippingAddress && (
                <div className="mt-2 text-xs text-gray-400">📍 {order.shippingAddress}</div>
              )}
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

export default function Orders() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const qc = useQueryClient();

  const { data: orders = [], isLoading, refetch } = useQuery<AdminOrder[]>({
    queryKey: ["admin-orders"],
    queryFn: () => apiFetch("/admin/orders"),
    refetchInterval: 15_000,
  });

  const filtered = orders.filter((o) => {
    const matchesSearch =
      !search ||
      String(o.id).includes(search) ||
      (o.customerEmail ?? "").toLowerCase().includes(search.toLowerCase()) ||
      (o.customerName ?? "").toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || o.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="flex-1">
            <h2 className="text-xl font-black text-gray-900">Order Management</h2>
            <p className="text-sm text-gray-400">{orders.length} total orders</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search orders…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8 pr-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-400 bg-white w-48"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-sm border border-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-400 bg-white"
            >
              <option value="all">All Status</option>
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
              ))}
            </select>
            <button
              onClick={() => refetch()}
              className="w-9 h-9 flex items-center justify-center border border-gray-200 rounded-xl hover:bg-gray-100 text-gray-500"
            >
              <RefreshCw size={15} />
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
              <table className="w-full min-w-[800px]">
                <thead>
                  <tr className="border-b border-gray-100">
                    {["#", "Customer", "Items", "Total", "Status", "Country", "Tracking", "Date"].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-4 py-12 text-center text-gray-400 text-sm">
                        No orders found
                      </td>
                    </tr>
                  ) : (
                    filtered.map((order) => <OrderRow key={order.id} order={order} />)
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
