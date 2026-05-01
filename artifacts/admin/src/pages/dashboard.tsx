import { useQuery } from "@tanstack/react-query";
import { AdminLayout } from "@/components/layout";
import { ShoppingCart, DollarSign, Users, Package, Clock } from "lucide-react";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

function apiFetch(path: string) {
  return fetch(`/api${path}`, { headers: { "Content-Type": "application/json" } }).then((r) => r.json());
}

interface Stats {
  totalOrders: number;
  totalSales: number;
  newCustomers: number;
  totalProducts: number;
  pendingOrders: number;
}

interface AdminOrder {
  id: number;
  status: string;
  total: number;
  shippingCountry: string;
  customerEmail: string | null;
  customerName: string | null;
  createdAt: string;
  items: { productName: string; quantity: number }[];
  trackingNumber: string | null;
}

const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-blue-100 text-blue-800",
  shipped: "bg-purple-100 text-purple-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

function StatCard({
  label,
  value,
  icon: Icon,
  color,
  sub,
}: {
  label: string;
  value: string;
  icon: any;
  color: string;
  sub?: string;
}) {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{label}</p>
          <p className="mt-2 text-2xl font-black text-gray-900">{value}</p>
          {sub && <p className="mt-1 text-xs text-gray-400">{sub}</p>}
        </div>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
          <Icon size={20} />
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useQuery<Stats>({
    queryKey: ["admin-stats"],
    queryFn: () => apiFetch("/admin/stats"),
    refetchInterval: 10_000,
  });

  const { data: orders = [], isLoading: ordersLoading } = useQuery<AdminOrder[]>({
    queryKey: ["admin-orders"],
    queryFn: () => apiFetch("/admin/orders"),
    refetchInterval: 10_000,
  });

  const recentOrders = orders.slice(0, 6);

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-black text-gray-900">Overview</h2>
          <p className="text-sm text-gray-400 mt-0.5">Real-time store performance</p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Total Sales"
            value={statsLoading ? "—" : `$${(stats?.totalSales ?? 0).toFixed(2)}`}
            icon={DollarSign}
            color="bg-yellow-100 text-yellow-700"
            sub="All time revenue"
          />
          <StatCard
            label="Total Orders"
            value={statsLoading ? "—" : String(stats?.totalOrders ?? 0)}
            icon={ShoppingCart}
            color="bg-blue-100 text-blue-700"
            sub={`${stats?.pendingOrders ?? 0} pending`}
          />
          <StatCard
            label="New Customers"
            value={statsLoading ? "—" : String(stats?.newCustomers ?? 0)}
            icon={Users}
            color="bg-green-100 text-green-700"
            sub="Last 30 days"
          />
          <StatCard
            label="Products"
            value={statsLoading ? "—" : String(stats?.totalProducts ?? 0)}
            icon={Package}
            color="bg-purple-100 text-purple-700"
            sub="Active listings"
          />
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock size={16} className="text-gray-400" />
              <h3 className="font-bold text-gray-900 text-sm">Recent Orders</h3>
            </div>
            <span className="text-xs text-gray-400 font-medium">Live • updates every 10s</span>
          </div>
          {ordersLoading ? (
            <div className="p-8 flex justify-center">
              <div className="animate-spin w-6 h-6 border-2 border-yellow-400 border-t-transparent rounded-full" />
            </div>
          ) : recentOrders.length === 0 ? (
            <div className="p-8 text-center text-gray-400 text-sm">No orders yet</div>
          ) : (
            <div className="divide-y divide-gray-50">
              {recentOrders.map((order) => (
                <div key={order.id} className="px-5 py-4 flex items-center gap-4 hover:bg-gray-50 transition-colors">
                  <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center text-xs font-bold text-gray-500 flex-shrink-0">
                    #{order.id}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">
                      {order.customerName ?? order.customerEmail ?? "Guest"}
                    </p>
                    <p className="text-xs text-gray-400 truncate">
                      {order.items.map((i) => `${i.productName} ×${i.quantity}`).join(", ")}
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-sm font-bold text-gray-900">${order.total.toFixed(2)}</p>
                    <p className="text-xs text-gray-400">{order.shippingCountry}</p>
                  </div>
                  <span className={`px-2 py-1 rounded-lg text-xs font-semibold flex-shrink-0 ${statusColors[order.status] ?? "bg-gray-100 text-gray-600"}`}>
                    {order.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
