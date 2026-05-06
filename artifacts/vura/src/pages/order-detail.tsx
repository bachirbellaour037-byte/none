import { Layout } from "@/components/layout";
import { usePreferences } from "@/hooks/use-preferences";
import { useGetOrder, getGetOrderQueryKey } from "@workspace/api-client-react";
import { useParams, Link } from "wouter";
import { ChevronLeft, Package, Truck, CheckCircle2, MapPin } from "lucide-react";
import { format } from "date-fns";

export default function OrderDetail() {
  const { id } = useParams();
  const { t, formatPrice } = usePreferences();
  const { data: order, isLoading } = useGetOrder(Number(id), {
    query: { enabled: !!id, queryKey: getGetOrderQueryKey(Number(id)) }
  });

  if (isLoading) {
    return (
      <Layout>
        <div className="space-y-4 animate-pulse max-w-4xl">
          <div className="h-8 bg-gray-100 rounded w-1/4" />
          <div className="h-40 bg-gray-100 rounded-xl" />
          <div className="h-64 bg-gray-100 rounded-xl" />
        </div>
      </Layout>
    );
  }

  if (!order) return <Layout><div className="py-20 text-center text-gray-500">Order not found</div></Layout>;

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 mb-6">
          <Link href="/orders" className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 transition-colors">
            <ChevronLeft className="w-4 h-4" />
            {t("orders")}
          </Link>
          <span className="text-gray-300">/</span>
          <span className="text-sm font-semibold text-gray-900">Order #{order.id}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Status + Items */}
          <div className="lg:col-span-2 space-y-5">
            {/* Status Card */}
            <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="font-bold text-gray-900 text-lg">Order #{order.id}</h2>
                  <p className="text-sm text-gray-500 mt-0.5">{format(new Date(order.createdAt), "MMMM d, yyyy 'at' h:mm a")}</p>
                </div>
                <span className={`px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                  order.status === "delivered" ? "bg-green-100 text-green-700" :
                  order.status === "shipped" ? "bg-blue-100 text-blue-700" :
                  order.status === "cancelled" ? "bg-red-100 text-red-700" :
                  "bg-yellow-100 text-yellow-700"
                }`}>
                  {order.status}
                </span>
              </div>

              {/* Timeline */}
              <div className="relative">
                <div className="absolute left-[15px] top-4 bottom-4 w-0.5 bg-gray-100" />

                {[
                  {
                    icon: Package,
                    label: "Order Confirmed",
                    active: true,
                    date: format(new Date(order.createdAt), "MMM d, yyyy"),
                    sub: null,
                  },
                  {
                    icon: Truck,
                    label: "Shipped",
                    active: order.status === "shipped" || order.status === "delivered",
                    date: null,
                    sub: order.trackingNumber ? `Tracking: ${order.trackingNumber}` : null,
                  },
                  {
                    icon: CheckCircle2,
                    label: "Delivered",
                    active: order.status === "delivered",
                    date: null,
                    sub: null,
                    green: true,
                  },
                ].map(({ icon: Icon, label, active, date, sub, green }) => (
                  <div key={label} className="relative flex gap-4 mb-6 last:mb-0">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 z-10 ${
                      active && green ? "bg-green-500" : active ? "bg-yellow-400" : "bg-gray-100"
                    }`}>
                      <Icon className={`w-4 h-4 ${active && green ? "text-white" : active ? "text-gray-900" : "text-gray-400"}`} />
                    </div>
                    <div className="pt-0.5">
                      <p className={`text-sm font-bold ${active ? "text-gray-900" : "text-gray-400"}`}>{label}</p>
                      {date && <p className="text-xs text-gray-500 mt-0.5">{date}</p>}
                      {sub && <p className="text-xs text-yellow-600 font-medium mt-0.5">{sub}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Items */}
            <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm">
              <h3 className="font-bold text-gray-900 mb-5">Items ({order.items.length})</h3>
              <div className="space-y-4">
                {order.items.map(item => (
                  <div key={item.id} className="flex gap-4 pb-4 border-b border-gray-50 last:border-0 last:pb-0">
                    <img src={item.productImage} alt={item.productName} className="w-18 h-18 w-20 h-20 object-cover rounded-xl bg-gray-50 shrink-0" />
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-gray-900 line-clamp-2 mb-2">{item.productName}</p>
                      <div className="flex justify-between items-center">
                        <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                        <p className="font-bold text-gray-900">{formatPrice(item.price * item.quantity)}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Summary + Address */}
          <div className="space-y-5">
            <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm">
              <h3 className="font-bold text-gray-900 mb-4">Order Summary</h3>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">{t("subtotal")}</span>
                  <span className="font-semibold text-gray-900">{formatPrice(order.total)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Shipping</span>
                  <span className="font-semibold text-gray-900">{formatPrice(order.shippingCost)}</span>
                </div>
                <div className="border-t border-gray-100 pt-3 flex justify-between">
                  <span className="font-bold text-gray-900">{t("total")}</span>
                  <span className="font-black text-yellow-500 text-lg">{formatPrice(order.total + order.shippingCost)}</span>
                </div>
              </div>
            </div>

            <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-3">
                <MapPin className="w-4 h-4 text-gray-400" />
                <h3 className="font-bold text-gray-900">Shipping Address</h3>
              </div>
              <p className="text-sm text-gray-600">{order.shippingAddress || "Address not provided"}</p>
              <p className="text-sm font-semibold text-gray-900 mt-1">{order.shippingCountry}</p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
