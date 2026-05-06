import { Layout } from "@/components/layout";
import { usePreferences } from "@/hooks/use-preferences";
import { useListOrders, getListOrdersQueryKey } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Package, ChevronRight, ShoppingBag } from "lucide-react";
import { format } from "date-fns";
import { Show } from "@clerk/react";
import { Button } from "@/components/ui/button";

function OrdersContent() {
  const { t, formatPrice } = usePreferences();
  const { data: orders, isLoading } = useListOrders({ query: { queryKey: getListOrdersQueryKey() } });

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-28 bg-gray-100 rounded-xl animate-pulse" />
        ))}
      </div>
    );
  }

  if (!orders?.length) {
    return (
      <div className="flex flex-col items-center justify-center py-28 text-center">
        <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-5">
          <Package className="w-10 h-10 text-gray-300" />
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">No orders yet</h2>
        <p className="text-gray-500 mb-8 max-w-sm">When you place orders, they will appear here.</p>
        <Button asChild className="bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-bold rounded-full px-10 h-12">
          <Link href="/home">Start Shopping</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {orders.map(order => (
        <Link
          key={order.id}
          href={`/orders/${order.id}`}
          className="flex items-center gap-5 bg-white border border-gray-100 rounded-xl p-5 shadow-sm hover:shadow-md hover:border-yellow-300 transition-all group"
        >
          {/* Thumbnails */}
          <div className="flex -space-x-2 shrink-0">
            {order.items.slice(0, 3).map((item, i) => (
              <div key={i} className="w-12 h-12 rounded-xl border-2 border-white bg-gray-100 overflow-hidden" style={{ zIndex: 3 - i }}>
                <img src={item.productImage} alt="" className="w-full h-full object-cover" />
              </div>
            ))}
            {order.items.length > 3 && (
              <div className="w-12 h-12 rounded-xl border-2 border-white bg-gray-100 flex items-center justify-center text-xs font-bold text-gray-600">
                +{order.items.length - 3}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 mb-1">
              <p className="font-bold text-gray-900">Order #{order.id}</p>
              <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                order.status === "delivered" ? "bg-green-100 text-green-700" :
                order.status === "shipped" ? "bg-blue-100 text-blue-700" :
                order.status === "cancelled" ? "bg-red-100 text-red-700" :
                "bg-yellow-100 text-yellow-700"
              }`}>
                {order.status}
              </span>
            </div>
            <p className="text-sm text-gray-500">{format(new Date(order.createdAt), "MMM d, yyyy")} · {order.items.length} item{order.items.length !== 1 ? "s" : ""}</p>
          </div>

          {/* Total + Arrow */}
          <div className="flex items-center gap-2 shrink-0">
            <span className="font-black text-gray-900 text-lg">{formatPrice(order.total + order.shippingCost)}</span>
            <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-yellow-500 transition-colors" />
          </div>
        </Link>
      ))}
    </div>
  );
}

export default function Orders() {
  const { t } = usePreferences();
  return (
    <Layout>
      <div className="mb-6 flex items-center gap-3">
        <ShoppingBag className="w-6 h-6 text-gray-400" />
        <h1 className="text-2xl font-black text-gray-900">{t("orders")}</h1>
      </div>

      <Show when="signed-in">
        <OrdersContent />
      </Show>

      <Show when="signed-out">
        <div className="flex flex-col items-center justify-center py-28 text-center">
          <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-5">
            <Package className="w-10 h-10 text-gray-300" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Sign in to view orders</h2>
          <Button asChild className="bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-bold rounded-full px-10 h-12 mt-4">
            <Link href="/sign-in">Sign In</Link>
          </Button>
        </div>
      </Show>
    </Layout>
  );
}
