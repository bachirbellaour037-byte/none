import { Layout } from "@/components/layout";
import { usePreferences } from "@/hooks/use-preferences";
import { useGetProduct, useAddCartItem, getGetCartQueryKey, useEstimateShipping, getEstimateShippingQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useParams, useLocation, Link } from "wouter";
import { Star, ChevronLeft, Truck, ShieldCheck, Check, ShoppingCart, Package } from "lucide-react";
import { useState } from "react";
import { useUser } from "@clerk/react";
import { Button } from "@/components/ui/button";

export default function ProductDetail() {
  const { id } = useParams();
  const { t, language, formatPrice } = usePreferences();
  const { isSignedIn } = useUser();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const [added, setAdded] = useState(false);
  const [activeImage, setActiveImage] = useState(0);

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
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 animate-pulse">
          <div className="aspect-square bg-gray-100 rounded-2xl" />
          <div className="space-y-4 py-4">
            <div className="h-8 bg-gray-100 rounded w-3/4" />
            <div className="h-6 bg-gray-100 rounded w-1/3" />
            <div className="h-12 bg-gray-100 rounded w-1/2" />
            <div className="h-24 bg-gray-100 rounded" />
          </div>
        </div>
      </Layout>
    );
  }

  if (!product) return <Layout><div className="py-20 text-center text-gray-500">Product not found</div></Layout>;

  const name = language === "ar" && product.nameAr ? product.nameAr :
    language === "fr" && product.nameFr ? product.nameFr :
      product.name;

  const desc = language === "ar" && product.descriptionAr ? product.descriptionAr :
    language === "fr" && product.descriptionFr ? product.descriptionFr :
      product.description;

  const images = product.images?.length ? product.images : [product.imageUrl];

  const discount = product.originalPrice && product.originalPrice > product.price
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : null;

  const handleAddToCart = () => {
    if (!isSignedIn) { setLocation("/sign-in"); return; }
    addCartItem.mutate(
      { data: { productId: product.id, quantity: 1 } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
          setAdded(true);
          setTimeout(() => setAdded(false), 2500);
        }
      }
    );
  };

  return (
    <Layout>
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <Link href="/home" className="hover:text-gray-900 transition-colors">Home</Link>
        <span>/</span>
        <Link href="/search" className="hover:text-gray-900 transition-colors">Products</Link>
        {product.categoryName && (
          <>
            <span>/</span>
            <Link href={`/search?category=${product.categoryId}`} className="hover:text-gray-900 transition-colors">
              {product.categoryName}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="text-gray-900 font-medium truncate max-w-[200px]">{name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Left: Images */}
        <div className="space-y-3">
          <div className="aspect-square bg-gray-50 rounded-2xl overflow-hidden border border-gray-100 shadow-sm">
            <img
              src={images[activeImage]}
              alt={name}
              className="w-full h-full object-cover"
            />
          </div>
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(i)}
                  className={`w-16 h-16 rounded-xl overflow-hidden shrink-0 border-2 transition-all ${activeImage === i ? "border-yellow-400" : "border-transparent"}`}
                >
                  <img src={img} alt={`View ${i + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Details */}
        <div className="flex flex-col py-2">
          <div className="flex items-center gap-2 mb-3">
            <div className="flex items-center gap-1 bg-yellow-50 px-2.5 py-1 rounded-full">
              <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
              <span className="text-sm font-bold text-gray-700">{product.rating.toFixed(1)}</span>
            </div>
            <span className="text-sm text-gray-400">({product.reviewCount} reviews)</span>
            <span className="text-sm text-gray-400">·</span>
            <span className="text-sm text-gray-400">{product.soldCount} sold</span>
          </div>

          <h1 className="text-2xl font-bold text-gray-900 leading-snug mb-5">{name}</h1>

          <div className="flex items-end gap-3 mb-6">
            <span className="text-4xl font-black text-yellow-500 leading-none">{formatPrice(product.price)}</span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-xl text-gray-400 line-through mb-0.5">{formatPrice(product.originalPrice)}</span>
            )}
            {discount && (
              <span className="bg-red-100 text-red-600 font-bold text-sm px-2.5 py-1 rounded-full mb-0.5">
                -{discount}%
              </span>
            )}
          </div>

          {/* Shipping Info */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            <div className="bg-gray-50 rounded-xl p-3 flex items-center gap-3">
              <Truck className="w-5 h-5 text-gray-500 shrink-0" />
              <div>
                <p className="text-xs font-bold text-gray-900">
                  {product.freeShipping ? t("free_shipping") : formatPrice(shippingEst?.cost ?? product.shippingCost)}
                </p>
                <p className="text-xs text-gray-400">{shippingEst?.estimatedDays ?? "7-14"} days</p>
              </div>
            </div>
            <div className="bg-gray-50 rounded-xl p-3 flex items-center gap-3">
              <ShieldCheck className="w-5 h-5 text-gray-500 shrink-0" />
              <div>
                <p className="text-xs font-bold text-gray-900">Buyer Protection</p>
                <p className="text-xs text-gray-400">Money-back guarantee</p>
              </div>
            </div>
          </div>

          {/* Stock */}
          <div className="mb-6">
            <p className="text-sm text-gray-500">
              <span className={`font-semibold ${product.stock > 10 ? "text-green-600" : "text-orange-500"}`}>
                {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
              </span>
            </p>
          </div>

          {/* Add to Cart */}
          <div className="flex gap-3 mb-8">
            <Button
              className={`flex-1 h-13 rounded-full font-bold text-base shadow-sm transition-all ${
                added ? "bg-green-500 hover:bg-green-600 text-white" : "bg-yellow-400 hover:bg-yellow-500 text-gray-900"
              }`}
              onClick={handleAddToCart}
              disabled={addCartItem.isPending || product.stock === 0}
            >
              {addCartItem.isPending ? t("loading") : added ? (
                <span className="flex items-center gap-2"><Check className="w-5 h-5" /> Added to Cart</span>
              ) : (
                <span className="flex items-center gap-2"><ShoppingCart className="w-5 h-5" /> {t("add_to_cart")}</span>
              )}
            </Button>
          </div>

          {/* Description */}
          <div className="border-t border-gray-100 pt-6">
            <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
              <Package className="w-4 h-4 text-gray-400" />
              Product Description
            </h3>
            <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">{desc}</p>
          </div>
        </div>
      </div>
    </Layout>
  );
}
