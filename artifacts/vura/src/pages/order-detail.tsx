import { Layout } from "@/components/layout";
import { usePreferences } from "@/hooks/use-preferences";
import { useGetOrder, getGetOrderQueryKey } from "@workspace/api-client-react";
import { useParams, Link } from "wouter";
import { ChevronLeft, Package, Truck, CheckCircle2 } from "lucide-react";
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
        <div className="p-4 space-y-4 animate-pulse">
          <div className="h-32 bg-gray-100 rounded-xl" />
          <div className="h-64 bg-gray-100 rounded-xl" />
        </div>
      </Layout>
    );
  }

  if (!order) return <Layout><div className="p-8 text-center">Order not found</div></Layout>;

  return (
    <Layout>
      <header className="px-4 py-3 bg-white sticky top-0 z-20 border-b border-gray-100 flex items-center">
        <Link href="/orders" className="p-2 -ml-2 text-gray-500 hover:text-gray-900">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-lg font-bold text-gray-900 mx-auto mr-7">{t("order_details")}</h1>
      </header>

      <div className="p-4 space-y-4">
        {/* Status Card */}
        <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <div>
              <p className="text-sm font-bold text-gray-900">Order #{order.id}</p>
              <p className="text-xs text-gray-500">{format(new Date(order.createdAt), "MMMM d, yyyy 'at' h:mm a")}</p>
            </div>
            <div className={`px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider ${
              order.status === "delivered" ? "bg-green-100 text-green-700" :
              order.status === "shipped" ? "bg-blue-100 text-blue-700" :
              order.status === "cancelled" ? "bg-red-100 text-red-700" :
              "bg-yellow-100 text-yellow-700"
            }`}>
              {order.status}
            </div>
          </div>

          <div className="relative pt-4">
            <div className="absolute left-[15px] top-6 bottom-4 w-0.5 bg-gray-100" />
            
            <div className="relative flex gap-4 mb-6">
              <div className="w-8 h-8 rounded-full bg-yellow-400 flex items-center justify-center shrink-0 z-10">
                <Package className="w-4 h-4 text-gray-900" />
              </div>
              <div>
                <p className="text-sm font-bold text-gray-900">Order Confirmed</p>
                <p className="text-xs text-gray-500">{format(new Date(order.createdAt), "MMM d, yyyy")}</p>
              </div>
            </div>

            <div className="relative flex gap-4 mb-6">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 z-10 ${
                order.status === "shipped" || order.status === "delivered" ? "bg-yellow-400" : "bg-gray-100"
              }`}>
                <Truck className={`w-4 h-4 ${order.status === "shipped" || order.status === "delivered" ? "text-gray-900" : "text-gray-400"}`} />
              </div>
              <div>
                <p className={`text-sm font-bold ${order.status === "shipped" || order.status === "delivered" ? "text-gray-900" : "text-gray-400"}`}>Shipped</p>
                {order.trackingNumber && (
                  <p className="text-xs text-yellow-600 font-medium mt-0.5">Tracking: {order.trackingNumber}</p>
                )}
              </div>
            </div>

            <div className="relative flex gap-4">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 z-10 ${
                order.status === "delivered" ? "bg-green-500" : "bg-gray-100"
              }`}>
                <CheckCircle2 className={`w-4 h-4 ${order.status === "delivered" ? "text-white" : "text-gray-400"}`} />
              </div>
              <div>
                <p className={`text-sm font-bold ${order.status === "delivered" ? "text-gray-900" : "text-gray-400"}`}>Delivered</p>
              </div>
            </div>
          </div>
        </div>

        {/* Items */}
        <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
          <h3 className="font-bold text-gray-900 mb-4">Items ({order.items.length})</h3>
          <div className="space-y-4">
            {order.items.map(item => (
              <div key={item.id} className="flex gap-4">
                <img src={item.productImage} alt={item.productName} className="w-16 h-16 object-cover rounded-lg bg-gray-50 shrink-0" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900 line-clamp-2 mb-1">{item.productName}</p>
                  <div className="flex justify-between items-center">
                    <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                    <p className="font-bold text-gray-900">{formatPrice(item.price)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Summary */}
        <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">{t("subtotal")}</span>
            <span className="font-medium text-gray-900">{formatPrice(order.total)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Shipping</span>
            <span className="font-medium text-gray-900">{formatPrice(order.shippingCost)}</span>
          </div>
          <div className="pt-2 mt-2 border-t border-gray-100 flex justify-between">
            <span className="font-bold text-gray-900">{t("total")}</span>
            <span className="font-black text-yellow-500 text-lg">{formatPrice(order.total + order.shippingCost)}</span>
          </div>
        </div>

        {/* Shipping Address */}
        <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
          <h3 className="font-bold text-gray-900 mb-2">Shipping to</h3>
          <p className="text-sm text-gray-600">{order.shippingAddress || "Address not provided"}</p>
          <p className="text-sm text-gray-600 font-medium mt-1">{order.shippingCountry}</p>
        </div>
      </div>
    </Layout>
  );
}
