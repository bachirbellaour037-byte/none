import { Layout } from "@/components/layout";
import { usePreferences } from "@/hooks/use-preferences";
import { useGetCart, useUpdateCartItem, useRemoveCartItem, getGetCartQueryKey, useCreateOrder, useClearCart } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { Trash2, Minus, Plus, ShoppingBag, ShieldCheck, Truck, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Show } from "@clerk/react";

function CartContent() {
  const { t, formatPrice, language } = usePreferences();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  const { data: cart, isLoading } = useGetCart({ query: { queryKey: getGetCartQueryKey() } });
  const updateCartItem = useUpdateCartItem();
  const removeCartItem = useRemoveCartItem();
  const clearCart = useClearCart();
  const createOrder = useCreateOrder();

  const handleUpdateQuantity = (id: number, quantity: number) => {
    if (quantity < 1) return;
    updateCartItem.mutate({ id, data: { quantity } }, { onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() }) });
  };

  const handleRemove = (id: number) => {
    removeCartItem.mutate({ id }, { onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() }) });
  };

  const handleClearCart = () => {
    clearCart.mutate(undefined, { onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() }) });
  };

  const handleCheckout = () => {
    createOrder.mutate(
      { data: { shippingCountry: "US", shippingAddress: "123 Main St", currency: "USD" } },
      {
        onSuccess: (order) => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
          setLocation(`/orders/${order.id}`);
        }
      }
    );
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="flex gap-4 p-5 bg-white rounded-xl animate-pulse border border-gray-100">
              <div className="w-24 h-24 bg-gray-100 rounded-xl shrink-0" />
              <div className="flex-1 space-y-3">
                <div className="h-4 bg-gray-100 rounded w-2/3" />
                <div className="h-4 bg-gray-100 rounded w-1/4" />
              </div>
            </div>
          ))}
        </div>
        <div className="h-48 bg-gray-100 animate-pulse rounded-xl" />
      </div>
    );
  }

  if (!cart?.items?.length) {
    return (
      <div className="flex flex-col items-center justify-center py-28 text-center">
        <div className="w-28 h-28 bg-gray-100 rounded-full flex items-center justify-center mb-6">
          <ShoppingBag className="w-12 h-12 text-gray-300" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">{t("empty_cart")}</h2>
        <p className="text-gray-500 mb-8 max-w-sm">Your cart is empty. Discover incredible deals from around the world.</p>
        <Button asChild className="bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-bold rounded-full px-10 h-12">
          <Link href="/home">Start Shopping</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Cart Items */}
      <div className="lg:col-span-2">
        <div className="flex justify-between items-center mb-4">
          <h2 className="font-bold text-gray-900">{cart.itemCount} {cart.itemCount === 1 ? "item" : "items"}</h2>
          <button onClick={handleClearCart} className="text-sm text-red-500 hover:text-red-600 font-medium transition-colors">
            Clear all
          </button>
        </div>

        <div className="space-y-3">
          {cart.items.map(item => {
            const name = language === "ar" && item.product.nameAr ? item.product.nameAr :
              language === "fr" && item.product.nameFr ? item.product.nameFr :
                item.product.name;

            return (
              <div key={item.id} className="flex gap-4 p-4 bg-white border border-gray-100 rounded-xl shadow-sm hover:shadow-md transition-shadow">
                <Link href={`/product/${item.product.id}`} className="shrink-0">
                  <img src={item.product.imageUrl} alt={name} className="w-24 h-24 object-cover rounded-xl bg-gray-50" />
                </Link>

                <div className="flex-1 flex flex-col min-w-0">
                  <div className="flex justify-between items-start gap-3 mb-2">
                    <Link href={`/product/${item.product.id}`} className="text-sm font-semibold text-gray-900 line-clamp-2 leading-snug hover:text-yellow-600 transition-colors">
                      {name}
                    </Link>
                    <button
                      onClick={() => handleRemove(item.id)}
                      className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="text-xl font-black text-yellow-500 leading-none mb-3">
                    {formatPrice(item.product.price * item.quantity)}
                  </div>

                  <div className="flex items-center gap-4 mt-auto">
                    <div className="flex items-center gap-2 bg-gray-50 rounded-full border border-gray-200 px-3 py-1.5">
                      <button
                        onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                        className="hover:bg-white rounded-full p-0.5 transition-colors"
                      >
                        <Minus className="w-3.5 h-3.5 text-gray-600" />
                      </button>
                      <span className="text-sm font-bold text-gray-900 min-w-[24px] text-center">{item.quantity}</span>
                      <button
                        onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                        className="hover:bg-white rounded-full p-0.5 transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5 text-gray-600" />
                      </button>
                    </div>
                    <span className="text-xs text-gray-400">{formatPrice(item.product.price)} each</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <Link href="/search" className="inline-flex items-center gap-2 text-sm text-yellow-600 font-semibold mt-5 hover:text-yellow-700 transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Continue Shopping
        </Link>
      </div>

      {/* Order Summary */}
      <div className="lg:col-span-1">
        <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-5 sticky top-[105px]">
          <h3 className="font-bold text-gray-900 text-lg mb-5">Order Summary</h3>

          <div className="space-y-3 mb-5">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">{t("subtotal")} ({cart.itemCount} items)</span>
              <span className="font-semibold text-gray-900">{formatPrice(cart.total)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Shipping estimate</span>
              <span className="font-semibold text-green-600">FREE</span>
            </div>
            <div className="border-t border-gray-100 pt-3 flex justify-between">
              <span className="font-bold text-gray-900">Total</span>
              <span className="text-xl font-black text-gray-900">{formatPrice(cart.total)}</span>
            </div>
          </div>

          <Button
            className="w-full h-12 rounded-full font-bold text-base bg-yellow-400 hover:bg-yellow-500 text-gray-900 shadow-sm mb-4"
            onClick={handleCheckout}
            disabled={createOrder.isPending}
          >
            {createOrder.isPending ? t("loading") : t("checkout")}
          </Button>

          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <ShieldCheck className="w-3.5 h-3.5 text-green-500 shrink-0" />
              <span>Secure checkout — 256-bit SSL encryption</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <Truck className="w-3.5 h-3.5 text-blue-500 shrink-0" />
              <span>Free worldwide shipping on this order</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Cart() {
  const { t } = usePreferences();
  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-2xl font-black text-gray-900">{t("cart")}</h1>
      </div>

      <Show when="signed-in">
        <CartContent />
      </Show>

      <Show when="signed-out">
        <div className="flex flex-col items-center justify-center py-28 text-center">
          <div className="w-28 h-28 bg-gray-100 rounded-full flex items-center justify-center mb-6">
            <ShoppingBag className="w-12 h-12 text-gray-300" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Sign in to view your cart</h2>
          <p className="text-gray-500 mb-8 max-w-sm">Access your saved items and enjoy a seamless checkout experience.</p>
          <Button asChild className="bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-bold rounded-full px-10 h-12">
            <Link href="/sign-in">Sign In</Link>
          </Button>
        </div>
      </Show>
    </Layout>
  );
}
