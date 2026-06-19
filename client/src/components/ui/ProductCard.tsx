import { Link } from "wouter";
import { ShoppingCart, Heart } from "lucide-react";
import { StarRating } from "./StarRating";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import { api } from "../../lib/api";
import { toast } from "../../lib/toast";

interface Product {
  id: number; name: string; price: string; comparePrice?: string;
  images: string[]; brand?: string; avgRating: string; reviewCount: number; stock: number;
}

export function ProductCard({ product }: { product: Product }) {
  const qc = useQueryClient();
  const discount = product.comparePrice
    ? Math.round((1 - parseFloat(product.price) / parseFloat(product.comparePrice)) * 100) : 0;

  const addToCart = useMutation({
    mutationFn: () => api.post("/cart", { productId: product.id, quantity: 1 }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["cart"] }); toast("Added to cart!"); },
    onError: () => toast("Please login to add to cart", "error"),
  });

  const toggleWishlist = useMutation({
    mutationFn: () => api.post("/cart/wishlist", { productId: product.id }),
    onSuccess: (d) => toast(d.wishlisted ? "Added to wishlist!" : "Removed from wishlist"),
    onError: () => toast("Please login first", "error"),
  });

  const img = Array.isArray(product.images) ? product.images[0] : product.images;

  return (
    <div className="card group overflow-hidden hover:shadow-md transition-shadow">
      <div className="relative overflow-hidden">
        <Link href={`/products/${product.id}`}>
          <img
            src={img || "https://images.unsplash.com/photo-1560343090-f0409e92791a?w=400"}
            alt={product.name}
            className="w-full h-52 object-cover group-hover:scale-105 transition-transform duration-300"
            onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1560343090-f0409e92791a?w=400"; }}
          />
        </Link>
        {discount > 0 && (
          <span className="absolute top-2 left-2 badge bg-red-500 text-white">{discount}% OFF</span>
        )}
        {product.stock <= 5 && product.stock > 0 && (
          <span className="absolute top-2 right-2 badge bg-orange-500 text-white">Only {product.stock} left</span>
        )}
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <span className="text-white font-bold text-lg">Out of Stock</span>
          </div>
        )}
        <button
          onClick={() => toggleWishlist.mutate()}
          className="absolute bottom-2 right-2 p-2 bg-white dark:bg-slate-800 rounded-full shadow opacity-0 group-hover:opacity-100 transition-opacity hover:text-red-500"
          aria-label="Add to wishlist"
        >
          <Heart size={16} />
        </button>
      </div>

      <div className="p-3">
        {product.brand && <p className="text-xs text-violet-600 font-medium uppercase tracking-wide">{product.brand}</p>}
        <Link href={`/products/${product.id}`}>
          <h3 className="font-medium text-sm text-slate-800 dark:text-slate-100 line-clamp-2 hover:text-violet-600 transition-colors mt-0.5">{product.name}</h3>
        </Link>
        <StarRating rating={parseFloat(product.avgRating)} showCount count={product.reviewCount} />
        <div className="flex items-center justify-between mt-2">
          <div>
            <span className="font-bold text-slate-900 dark:text-white">₹{parseFloat(product.price).toLocaleString()}</span>
            {product.comparePrice && (
              <span className="text-xs text-slate-400 line-through ml-2">₹{parseFloat(product.comparePrice).toLocaleString()}</span>
            )}
          </div>
          <button
            onClick={() => addToCart.mutate()}
            disabled={product.stock === 0 || addToCart.isPending}
            className="p-2 bg-violet-600 hover:bg-violet-700 text-white rounded-lg transition-colors disabled:opacity-50"
            aria-label="Add to cart"
          >
            <ShoppingCart size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
