import { Layout } from "@/components/layout";
import { usePreferences } from "@/hooks/use-preferences";
import { useGetProduct, useAddCartItem, getGetCartQueryKey, useEstimateShipping, getEstimateShippingQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useParams, useLocation } from "wouter";
import { Star, ChevronLeft, Truck, ShieldCheck, Check } from "lucide-react";
import { useState } from "react";
import { useUser } from "@clerk/react";
import { Button } from "@/components/ui/button";

export default function ProductDetail() {
  const { id } = useParams();
  const { t, language, formatPrice } = usePreferences();
  const { isSignedIn, user } = useUser();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const [added, setAdded] = useState(false);

  const { data: product, isLoading } = useGetProduct(Number(id), { 
    query: { enabled: !!id, queryKey: ["/api/products", Number(id)] } 
  });
  
  const { data: shippingEst } = useEstimateShipping({ country: "US", weight: 1 }, {
    query: { enabled: !!product, queryKey: getEstimateShippingQueryKey({ country: "US", weight: 1 }) }
  });
  
  const addCartItem = useAddCartItem();

  if (isLoading) {
    return (
      <Layout>
        <div className="animate-pulse">
          <div className="h-96 bg-gray-200" />
          <div className="p-4 space-y-4">
            <div className="h-8 bg-gray-200 rounded w-3/4" />
            <div className="h-6 bg-gray-200 rounded w-1/4" />
            <div className="h-24 bg-gray-200 rounded" />
          </div>
        </div>
      </Layout>
    );
  }

  if (!product) return <Layout><div className="p-8 text-center">Product not found</div></Layout>;

  const name = language === "ar" && product.nameAr ? product.nameAr : 
               language === "fr" && product.nameFr ? product.nameFr : 
               product.name;
               
  const desc = language === "ar" && product.descriptionAr ? product.descriptionAr : 
               language === "fr" && product.descriptionFr ? product.descriptionFr : 
               product.description;

  const handleAddToCart = () => {
    if (!isSignedIn) {
      setLocation("/sign-in");
      return;
    }

    addCartItem.mutate(
      { data: { productId: product.id, quantity: 1 } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
          setAdded(true);
          setTimeout(() => setAdded(false), 2000);
        }
      }
    );
  };

  return (
    <Layout>
      <div className="relative">
        <button 
          onClick={() => window.history.back()} 
          className="absolute top-4 left-4 z-10 w-10 h-10 bg-white/80 backdrop-blur rounded-full flex items-center justify-center shadow-sm"
        >
          <ChevronLeft className="w-6 h-6 text-gray-900" />
        </button>
        
        <div className="aspect-square bg-gray-100 overflow-hidden snap-x snap-mandatory flex overflow-x-auto scrollbar-hide">
          {product.images?.length ? product.images.map((img, i) => (
            <img key={i} src={img} alt={`${name} - ${i+1}`} className="w-full h-full object-cover shrink-0 snap-center" />
          )) : (
            <img src={product.imageUrl} alt={name} className="w-full h-full object-cover shrink-0 snap-center" />
          )}
        </div>
      </div>

      <div className="p-4 bg-white">
        <div className="flex items-center gap-1 mb-2">
          <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
          <span className="text-sm font-bold text-gray-700">{product.rating.toFixed(1)}</span>
          <span className="text-sm text-gray-400">({product.reviewCount} reviews) • {product.soldCount} sold</span>
        </div>
        
        <h1 className="text-xl font-bold text-gray-900 leading-snug mb-3">{name}</h1>
        
        <div className="flex items-end gap-2 mb-4">
          <span className="text-3xl font-black text-yellow-500 leading-none">{formatPrice(product.price)}</span>
          {product.originalPrice && product.originalPrice > product.price && (
            <span className="text-lg text-gray-400 line-through mb-0.5">
              {formatPrice(product.originalPrice)}
            </span>
          )}
        </div>

        <div className="flex items-center gap-3 bg-gray-50 p-3 rounded-xl mb-6">
          <div className="flex items-center justify-center w-10 h-10 bg-white rounded-full shadow-sm text-gray-700">
            <Truck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-gray-900">
              {product.freeShipping ? t("free_shipping") : `Shipping: ${formatPrice(shippingEst?.cost ?? product.shippingCost)}`}
            </p>
            <p className="text-xs text-gray-500">Estimated delivery: {shippingEst?.estimatedDays ?? "7-14"} days</p>
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="font-bold text-gray-900">Description</h3>
          <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">{desc}</p>
        </div>
      </div>
      
      {/* Sticky Bottom Action */}
      <div className="fixed bottom-16 left-0 right-0 bg-white border-t border-gray-200 p-4 z-40 max-w-lg mx-auto">
        <Button 
          className={`w-full h-12 rounded-full font-bold text-lg shadow-md transition-all ${
            added ? "bg-green-500 hover:bg-green-600 text-white" : "bg-yellow-400 hover:bg-yellow-500 text-gray-900"
          }`}
          onClick={handleAddToCart}
          disabled={addCartItem.isPending}
        >
          {addCartItem.isPending ? t("loading") : added ? <span className="flex items-center gap-2"><Check className="w-5 h-5"/> Added</span> : t("add_to_cart")}
        </Button>
      </div>
    </Layout>
  );
}
