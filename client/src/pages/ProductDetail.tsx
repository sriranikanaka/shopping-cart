import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth";
import { toast } from "../lib/toast";
import { StarRating } from "../components/ui/StarRating";
import { ProductCard } from "../components/ui/ProductCard";
import { SkeletonText } from "../components/ui/Skeleton";
import { ShoppingCart, Zap, Heart, ChevronLeft, ChevronRight, Store, MessageCircle, Plus } from "lucide-react";

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const qc = useQueryClient();

  const [imgIdx, setImgIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [qty, setQty] = useState(1);
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: "", body: "" });
  const [questionText, setQuestionText] = useState("");
  const [activeTab, setActiveTab] = useState<"reviews" | "qa">("reviews");

  const { data, isLoading, isError } = useQuery({
    queryKey: ["product", id],
    queryFn: () => api.get(`/products/${id}`),
    retry: 2,
  });

  if (isLoading) return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <div className="skeleton h-96 rounded-2xl" />
        <div className="space-y-4"><SkeletonText lines={6} /></div>
      </div>
    </div>
  );

  if (isError || !data) return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center">
      <p className="text-5xl mb-4">📦</p>
      <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-2">Product not found</h2>
      <p className="text-slate-400 mb-6">This product may have been removed or the server is starting up. Please try again.</p>
      <button onClick={() => window.history.back()} className="btn-primary px-6 py-2">Go Back</button>
    </div>
  );

  const addToCart = useMutation({
    mutationFn: () => api.post("/cart", { productId: parseInt(id!), quantity: qty, selectedSize, selectedColor }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["cart"] }); toast("Added to cart!"); },
    onError: () => toast("Please login to add to cart", "error"),
  });

  const buyNow = useMutation({
    mutationFn: () => api.post("/cart", { productId: parseInt(id!), quantity: qty, selectedSize, selectedColor }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["cart"] }); navigate("/checkout"); },
    onError: () => toast("Please login first", "error"),
  });

  const submitReview = useMutation({
    mutationFn: () => api.post(`/products/${id}/reviews`, reviewForm),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["product", id] }); toast("Review submitted!"); },
  });

  const submitQuestion = useMutation({
    mutationFn: () => api.post(`/products/${id}/questions`, { question: questionText }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["product", id] }); toast("Question posted!"); setQuestionText(""); },
  });

  const images = Array.isArray(data.images) ? data.images : [];
  const sizes = data.variants?.sizes || [];
  const colors = data.variants?.colors || [];
  const discount = data.comparePrice ? Math.round((1 - parseFloat(data.price) / parseFloat(data.comparePrice)) * 100) : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Product Main */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-12">
        {/* Image Gallery */}
        <div>
          <div className="relative rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 aspect-square mb-3">
            <img src={images[imgIdx] || "https://images.unsplash.com/photo-1560343090-f0409e92791a?w=600"}
              alt={data.name} className="w-full h-full object-cover"
              onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1560343090-f0409e92791a?w=600"; }} />
            {discount > 0 && <span className="absolute top-3 left-3 badge bg-red-500 text-white text-sm px-3 py-1">{discount}% OFF</span>}
            {images.length > 1 && (
              <>
                <button onClick={() => setImgIdx((i) => (i - 1 + images.length) % images.length)} className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/80 rounded-full flex items-center justify-center shadow"><ChevronLeft size={16} /></button>
                <button onClick={() => setImgIdx((i) => (i + 1) % images.length)} className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/80 rounded-full flex items-center justify-center shadow"><ChevronRight size={16} /></button>
              </>
            )}
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {images.map((img: string, i: number) => (
              <button key={i} onClick={() => setImgIdx(i)}
                className={`w-16 h-16 rounded-lg overflow-hidden shrink-0 ring-2 transition ${i === imgIdx ? "ring-violet-500" : "ring-transparent"}`}>
                <img src={img} alt="" className="w-full h-full object-cover"
                  onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1560343090-f0409e92791a?w=100"; }} />
              </button>
            ))}
          </div>
        </div>

        {/* Details */}
        <div>
          {data.brand && <p className="text-violet-600 font-semibold text-sm uppercase tracking-wide mb-1">{data.brand}</p>}
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white mb-3">{data.name}</h1>
          <div className="flex items-center gap-3 mb-4">
            <StarRating rating={parseFloat(data.avgRating)} size={18} showCount count={data.reviewCount} />
          </div>

          <div className="flex items-baseline gap-3 mb-6">
            <span className="text-3xl font-bold text-slate-900 dark:text-white">₹{parseFloat(data.price).toLocaleString()}</span>
            {data.comparePrice && <span className="text-lg text-slate-400 line-through">₹{parseFloat(data.comparePrice).toLocaleString()}</span>}
            {discount > 0 && <span className="badge bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 text-sm px-2 py-1">{discount}% off</span>}
          </div>

          {/* Size selector */}
          {sizes.length > 0 && (
            <div className="mb-4">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Size</p>
              <div className="flex flex-wrap gap-2">
                {sizes.map((s: string) => (
                  <button key={s} onClick={() => setSelectedSize(s)}
                    className={`px-4 py-2 rounded-lg border text-sm font-medium transition ${selectedSize === s ? "border-violet-600 bg-violet-600 text-white" : "border-slate-300 dark:border-slate-600 hover:border-violet-400"}`}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Color selector */}
          {colors.length > 0 && (
            <div className="mb-4">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Color</p>
              <div className="flex flex-wrap gap-2">
                {colors.map((c: string) => (
                  <button key={c} onClick={() => setSelectedColor(c)}
                    className={`px-4 py-2 rounded-lg border text-sm font-medium transition ${selectedColor === c ? "border-violet-600 bg-violet-600 text-white" : "border-slate-300 dark:border-slate-600 hover:border-violet-400"}`}>
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity */}
          <div className="flex items-center gap-3 mb-6">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">Qty:</p>
            <div className="flex items-center border border-slate-300 dark:border-slate-600 rounded-lg">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-700 transition">−</button>
              <span className="px-4 py-2 font-medium min-w-[3rem] text-center">{qty}</span>
              <button onClick={() => setQty((q) => Math.min(data.stock, q + 1))} className="px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-700 transition">+</button>
            </div>
            <span className="text-sm text-slate-500">{data.stock} in stock</span>
          </div>

          <div className="flex gap-3 mb-6">
            <button onClick={() => addToCart.mutate()} disabled={data.stock === 0 || addToCart.isPending}
              className="flex-1 btn-outline flex items-center justify-center gap-2 py-3">
              <ShoppingCart size={18} /> Add to Cart
            </button>
            <button onClick={() => buyNow.mutate()} disabled={data.stock === 0 || buyNow.isPending}
              className="flex-1 btn-primary flex items-center justify-center gap-2 py-3">
              <Zap size={18} /> Buy Now
            </button>
          </div>

          {/* Seller info */}
          {data.businessName && (
            <div className="card p-4 flex items-center gap-3">
              <div className="w-10 h-10 bg-violet-100 dark:bg-violet-900 rounded-full flex items-center justify-center">
                <Store size={18} className="text-violet-600" />
              </div>
              <div>
                <p className="text-xs text-slate-500">Sold by</p>
                <p className="font-semibold text-sm">{data.businessName}</p>
              </div>
            </div>
          )}

          {/* Description */}
          {data.description && (
            <div className="mt-4">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Description</p>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{data.description}</p>
            </div>
          )}
        </div>
      </div>

      {/* Reviews & Q&A Tabs */}
      <div className="mb-12">
        <div className="flex border-b border-slate-200 dark:border-slate-700 mb-6">
          {(["reviews", "qa"] as const).map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 text-sm font-semibold border-b-2 transition ${activeTab === tab ? "border-violet-600 text-violet-600" : "border-transparent text-slate-500 hover:text-slate-700"}`}>
              {tab === "reviews" ? `Reviews (${data.reviews?.length || 0})` : "Q&A"}
            </button>
          ))}
        </div>

        {activeTab === "reviews" && (
          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-4">
              {data.reviews?.length === 0 && <p className="text-slate-400 text-sm">No reviews yet. Be the first!</p>}
              {data.reviews?.map((r: any) => (
                <div key={r.id} className="card p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-violet-100 dark:bg-violet-900 rounded-full flex items-center justify-center text-xs font-bold text-violet-700">{r.userName?.[0]?.toUpperCase()}</div>
                      <span className="text-sm font-medium">{r.userName}</span>
                    </div>
                    <StarRating rating={r.rating} size={12} />
                  </div>
                  {r.title && <p className="font-medium text-sm mb-1">{r.title}</p>}
                  {r.body && <p className="text-sm text-slate-600 dark:text-slate-400">{r.body}</p>}
                </div>
              ))}
            </div>
            {user && (
              <div className="card p-5">
                <h3 className="font-semibold mb-4">Write a Review</h3>
                <div className="flex gap-1 mb-3">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button key={s} onClick={() => setReviewForm(f => ({ ...f, rating: s }))}
                      className={`text-2xl ${s <= reviewForm.rating ? "text-amber-400" : "text-slate-300"}`}>★</button>
                  ))}
                </div>
                <input value={reviewForm.title} onChange={(e) => setReviewForm(f => ({ ...f, title: e.target.value }))} placeholder="Review title" className="input mb-3 text-sm" />
                <textarea value={reviewForm.body} onChange={(e) => setReviewForm(f => ({ ...f, body: e.target.value }))} placeholder="Share your experience..." className="input mb-3 text-sm h-24 resize-none" />
                <button onClick={() => submitReview.mutate()} disabled={submitReview.isPending} className="btn-primary w-full">Submit Review</button>
              </div>
            )}
          </div>
        )}

        {activeTab === "qa" && (
          <div className="space-y-4">
            {data.questions?.map((q: any) => (
              <div key={q.id} className="card p-4">
                <div className="flex gap-2 mb-2">
                  <MessageCircle size={16} className="text-violet-500 shrink-0 mt-0.5" />
                  <p className="text-sm font-medium">{q.question}</p>
                </div>
                {q.answer && (
                  <div className="ml-6 pl-3 border-l-2 border-violet-200 text-sm text-slate-600 dark:text-slate-400">{q.answer}</div>
                )}
              </div>
            ))}
            {user && (
              <div className="flex gap-3">
                <input value={questionText} onChange={(e) => setQuestionText(e.target.value)} placeholder="Ask a question about this product..." className="input flex-1 text-sm" />
                <button onClick={() => submitQuestion.mutate()} disabled={!questionText.trim()} className="btn-primary flex items-center gap-1 px-4"><Plus size={14} /> Ask</button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Related Products */}
      {data.related?.length > 0 && (
        <div>
          <h2 className="section-title mb-6">Related Products</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {data.related.map((p: any) => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      )}
    </div>
  );
}
