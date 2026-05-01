import { Layout } from "@/components/layout";
import { usePreferences } from "@/hooks/use-preferences";
import { useListOrders, getListOrdersQueryKey } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Package, ChevronRight } from "lucide-react";
import { format } from "date-fns";
import { Show } from "@clerk/react";

function OrdersContent() {
  const { t, formatPrice } = usePreferences();
  const { data: orders, isLoading } = useListOrders({ query: { queryKey: getListOrdersQueryKey() } });

  if (isLoading) {
    return (
      <div className="p-4 space-y-3">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-24 bg-gray-100 rounded-xl animate-pulse" />
        ))}
      </div>
    );
  }

  if (!orders?.length) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
        <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-6">
          <Package className="w-10 h-10 text-gray-400" />
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">No orders yet</h2>
        <p className="text-gray-500 mb-8 max-w-[250px]">When you place orders, they will appear here.</p>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-3">
      {orders.map(order => (
        <Link 
          key={order.id} 
          href={`/orders/${order.id}`}
          className="block bg-white border border-gray-100 rounded-xl p-4 shadow-sm hover:border-yellow-300 transition-colors"
        >
          <div className="flex justify-between items-start mb-3">
            <div>
              <p className="text-sm font-bold text-gray-900">Order #{order.id}</p>
              <p className="text-xs text-gray-500">{format(new Date(order.createdAt), "MMM d, yyyy")}</p>
            </div>
            <div className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${
              order.status === "delivered" ? "bg-green-100 text-green-700" :
              order.status === "shipped" ? "bg-blue-100 text-blue-700" :
              order.status === "cancelled" ? "bg-red-100 text-red-700" :
              "bg-yellow-100 text-yellow-700"
            }`}>
              {order.status}
            </div>
          </div>
          
          <div className="flex justify-between items-end">
            <div className="flex -space-x-2">
              {order.items.slice(0, 3).map((item, i) => (
                <div key={i} className="w-10 h-10 rounded-full border-2 border-white bg-gray-100 overflow-hidden relative z-[3-i]">
                  <img src={item.productImage} alt="" className="w-full h-full object-cover" />
                </div>
              ))}
              {order.items.length > 3 && (
                <div className="w-10 h-10 rounded-full border-2 border-white bg-gray-100 flex items-center justify-center text-xs font-bold text-gray-600 relative z-0">
                  +{order.items.length - 3}
                </div>
              )}
            </div>
            
            <div className="flex items-center gap-2">
              <span className="font-bold text-gray-900">{formatPrice(order.total + order.shippingCost)}</span>
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </div>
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
      <header className="px-4 py-3 bg-white sticky top-0 z-20 border-b border-gray-100 flex items-center justify-center">
        <h1 className="text-lg font-bold text-gray-900">{t("orders")}</h1>
      </header>
      
      <Show when="signed-in">
        <OrdersContent />
      </Show>
    </Layout>
  );
}
