import { Layout } from "@/components/layout";
import { usePreferences } from "@/hooks/use-preferences";
import { useGetCart, useUpdateCartItem, useRemoveCartItem, getGetCartQueryKey, useCreateOrder, useClearCart } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { Trash2, Minus, Plus, ShoppingBag } from "lucide-react";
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
    updateCartItem.mutate(
      { id, data: { quantity } },
      { onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() }) }
    );
  };

  const handleRemove = (id: number) => {
    removeCartItem.mutate(
      { id },
      { onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() }) }
    );
  };

  const handleClearCart = () => {
    clearCart.mutate(undefined, {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() })
    });
  };

  const handleCheckout = () => {
    createOrder.mutate(
      { data: { shippingCountry: "US", shippingAddress: "123 Main St", currency: "USD" } },
      { onSuccess: (order) => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
          setLocation(`/orders/${order.id}`);
        }
      }
    );
  };

  if (isLoading) {
    return (
      <div className="p-4 space-y-4">
        {[1, 2, 3].map(i => (
          <div key={i} className="flex gap-4 p-4 bg-gray-50 rounded-xl animate-pulse">
            <div className="w-20 h-20 bg-gray-200 rounded-lg shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-gray-200 rounded w-3/4" />
              <div className="h-4 bg-gray-200 rounded w-1/4" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!cart?.items?.length) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
        <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-6">
          <ShoppingBag className="w-10 h-10 text-gray-400" />
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">{t("empty_cart")}</h2>
        <p className="text-gray-500 mb-8 max-w-[250px]">Explore our global marketplace and find incredible deals.</p>
        <Button asChild className="bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-bold rounded-full px-8">
          <Link href="/home">Start Shopping</Link>
        </Button>
      </div>
    );
  }

  return (
    <>
      <div className="p-4 flex justify-end">
        <button onClick={handleClearCart} className="text-sm font-medium text-red-500 hover:text-red-600 transition-colors">
          Clear Cart
        </button>
      </div>
      <div className="px-4 space-y-4 pb-32">
        {cart.items.map(item => {
          const name = language === "ar" && item.product.nameAr ? item.product.nameAr : 
                       language === "fr" && item.product.nameFr ? item.product.nameFr : 
                       item.product.name;
          
          return (
            <div key={item.id} className="flex gap-4 p-3 bg-white border border-gray-100 rounded-xl shadow-sm">
              <Link href={`/product/${item.product.id}`} className="shrink-0">
                <img src={item.product.imageUrl} alt={name} className="w-20 h-20 object-cover rounded-lg bg-gray-50" />
              </Link>
              
              <div className="flex-1 flex flex-col">
                <div className="flex justify-between items-start gap-2 mb-1">
                  <Link href={`/product/${item.product.id}`} className="text-sm font-medium text-gray-900 line-clamp-2 leading-snug">
                    {name}
                  </Link>
                  <button 
                    onClick={() => handleRemove(item.id)}
                    className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                
                <div className="text-lg font-black text-yellow-500 leading-none mb-3">
                  {formatPrice(item.product.price)}
                </div>
                
                <div className="flex items-center justify-between mt-auto">
                  <div className="flex items-center gap-3 bg-gray-50 rounded-full border border-gray-200 px-2 py-1">
                    <button 
                      onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                      className="p-1 hover:bg-white rounded-full transition-colors"
                    >
                      <Minus className="w-3.5 h-3.5 text-gray-600" />
                    </button>
                    <span className="text-sm font-bold text-gray-900 min-w-[20px] text-center">
                      {item.quantity}
                    </span>
                    <button 
                      onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                      className="p-1 hover:bg-white rounded-full transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5 text-gray-600" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="fixed bottom-16 left-0 right-0 bg-white border-t border-gray-200 p-4 z-40 max-w-lg mx-auto shadow-[0_-4px_10px_rgba(0,0,0,0.05)]">
        <div className="flex justify-between items-center mb-3">
          <span className="text-gray-500 font-medium">{t("subtotal")} ({cart.itemCount} items)</span>
          <span className="text-xl font-black text-gray-900">{formatPrice(cart.total)}</span>
        </div>
        <Button 
          className="w-full h-12 rounded-full font-bold text-lg bg-yellow-400 hover:bg-yellow-500 text-gray-900 shadow-sm"
          onClick={handleCheckout}
          disabled={createOrder.isPending}
        >
          {createOrder.isPending ? t("loading") : t("checkout")}
        </Button>
      </div>
    </>
  );
}

export default function Cart() {
  const { t } = usePreferences();
  return (
    <Layout>
      <header className="px-4 py-3 bg-white sticky top-0 z-20 border-b border-gray-100 flex items-center justify-center">
        <h1 className="text-lg font-bold text-gray-900">{t("cart")}</h1>
      </header>

      <Show when="signed-in">
        <CartContent />
      </Show>

      <Show when="signed-out">
        <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
          <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-6">
            <ShoppingBag className="w-10 h-10 text-gray-400" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Sign in to view your cart</h2>
          <p className="text-gray-500 mb-8 max-w-[250px]">Access your saved items and enjoy a seamless checkout experience.</p>
          <Button asChild className="bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-bold rounded-full px-8">
            <Link href="/sign-in">Sign In</Link>
          </Button>
        </div>
      </Show>
    </Layout>
  );
}
