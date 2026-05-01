import { Link } from "wouter";
import { Star, Plus, Check } from "lucide-react";
import { Product } from "@workspace/api-client-react";
import { usePreferences } from "@/hooks/use-preferences";
import { useAddCartItem, getGetCartQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useUser } from "@clerk/react";
import { useLocation } from "wouter";

export function ProductCard({ product }: { product: Product }) {
  const { t, formatPrice, language } = usePreferences();
  const queryClient = useQueryClient();
  const addCartItem = useAddCartItem();
  const [added, setAdded] = useState(false);
  const { isSignedIn } = useUser();
  const [, setLocation] = useLocation();

  const name = language === "ar" && product.nameAr ? product.nameAr : 
               language === "fr" && product.nameFr ? product.nameFr : 
               product.name;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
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
    <Link href={`/product/${product.id}`} className="group bg-white border border-gray-100 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all active:scale-[0.98] flex flex-col">
      <div className="relative aspect-square overflow-hidden bg-gray-50">
        <img 
          src={product.imageUrl} 
          alt={name} 
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {product.freeShipping && (
          <div className="absolute top-2 right-2 bg-black text-white text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wide">
            {t("free_shipping")}
          </div>
        )}
      </div>
      
      <div className="p-3 flex-1 flex flex-col">
        <h3 className="text-sm font-medium text-gray-900 line-clamp-2 mb-1 leading-snug">{name}</h3>
        
        <div className="flex items-center gap-1 mb-2">
          <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
          <span className="text-xs font-bold text-gray-700">{product.rating.toFixed(1)}</span>
          <span className="text-xs text-gray-400">({product.reviewCount})</span>
        </div>
        
        <div className="mt-auto pt-2 flex items-end justify-between gap-2">
          <div className="flex flex-col">
            <span className="text-lg font-black text-yellow-500 leading-none">{formatPrice(product.price)}</span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-xs text-gray-400 line-through mt-0.5">
                {formatPrice(product.originalPrice)}
              </span>
            )}
          </div>
          
          <button 
            onClick={handleAddToCart}
            disabled={addCartItem.isPending}
            className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 transition-colors ${
              added ? "bg-green-500 text-white" : "bg-yellow-400 text-gray-900 hover:bg-yellow-500"
            }`}
          >
            {added ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </Link>
  );
}
