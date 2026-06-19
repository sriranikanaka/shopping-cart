import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { api } from "../lib/api";
import { toast } from "../lib/toast";
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from "lucide-react";

export default function Cart() {
  const [, navigate] = useLocation();
  const qc = useQueryClient();

  const { data: cart = [], isLoading } = useQuery({ queryKey: ["cart"], queryFn: () => api.get("/cart") });

  const updateQty = useMutation({
    mutationFn: ({ id, quantity }: { id: number; quantity: number }) => api.put(`/cart/${id}`, { quantity }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["cart"] }),
  });

  const removeItem = useMutation({
    mutationFn: (id: number) => api.delete(`/cart/${id}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["cart"] }); toast("Item removed"); },
  });

  const subtotal = cart.reduce((s: number, i: any) => s + parseFloat(i.price) * i.quantity, 0);
  const shipping = subtotal >= 999 ? 0 : 99;
  const total = subtotal + shipping;

  if (isLoading) return <div className="max-w-4xl mx-auto px-4 py-12 text-center text-slate-400">Loading cart...</div>;

  if (cart.length === 0) return (
    <div className="max-w-4xl mx-auto px-4 py-20 text-center">
      <ShoppingBag size={64} className="mx-auto text-slate-300 mb-4" />
      <h2 className="text-2xl font-bold mb-2">Your cart is empty</h2>
      <p className="text-slate-400 mb-6">Add some products to get started</p>
      <Link href="/products" className="btn-primary px-8 py-3 inline-block">Start Shopping</Link>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="section-title mb-6">Shopping Cart ({cart.length} items)</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {cart.map((item: any) => {
            const img = Array.isArray(item.images) ? item.images[0] : item.images;
            return (
              <div key={item.id} className="card p-4 flex gap-4">
                <img src={img || "https://images.unsplash.com/photo-1560343090-f0409e92791a?w=200"} alt={item.name}
                  className="w-24 h-24 object-cover rounded-xl shrink-0"
                  onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1560343090-f0409e92791a?w=200"; }} />
                <div className="flex-1 min-w-0">
                  <Link href={`/products/${item.productId}`} className="font-semibold text-slate-800 dark:text-white hover:text-violet-600 line-clamp-2">{item.name}</Link>
                  {(item.selectedSize || item.selectedColor) && (
                    <p className="text-xs text-slate-500 mt-0.5">{[item.selectedSize, item.selectedColor].filter(Boolean).join(" · ")}</p>
                  )}
                  <p className="font-bold text-violet-700 dark:text-violet-400 mt-1">₹{parseFloat(item.price).toLocaleString()}</p>
                </div>
                <div className="flex flex-col items-end gap-3 shrink-0">
                  <button onClick={() => removeItem.mutate(item.id)} className="text-red-400 hover:text-red-600 transition p-1" aria-label="Remove">
                    <Trash2 size={16} />
                  </button>
                  <div className="flex items-center border border-slate-300 dark:border-slate-600 rounded-lg overflow-hidden">
                    <button onClick={() => updateQty.mutate({ id: item.id, quantity: item.quantity - 1 })} className="px-2 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 transition"><Minus size={14} /></button>
                    <span className="px-3 py-1.5 font-medium text-sm min-w-[2.5rem] text-center">{item.quantity}</span>
                    <button onClick={() => updateQty.mutate({ id: item.id, quantity: item.quantity + 1 })} disabled={item.quantity >= item.stock} className="px-2 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 transition disabled:opacity-40"><Plus size={14} /></button>
                  </div>
                  <p className="text-sm font-semibold">₹{(parseFloat(item.price) * item.quantity).toLocaleString()}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary */}
        <div>
          <div className="card p-6 sticky top-24">
            <h2 className="font-bold text-lg mb-5">Order Summary</h2>
            <div className="space-y-3 text-sm mb-5">
              <div className="flex justify-between"><span className="text-slate-500">Subtotal</span><span>₹{subtotal.toLocaleString()}</span></div>
              <div className="flex justify-between">
                <span className="text-slate-500">Shipping</span>
                <span className={shipping === 0 ? "text-green-600 font-medium" : ""}>{shipping === 0 ? "FREE" : `₹${shipping}`}</span>
              </div>
              {subtotal < 999 && <p className="text-xs text-violet-500">Add ₹{(999 - subtotal).toLocaleString()} more for free shipping!</p>}
              <div className="border-t border-slate-200 dark:border-slate-700 pt-3 flex justify-between font-bold text-base">
                <span>Total</span>
                <span>₹{total.toLocaleString()}</span>
              </div>
            </div>
            <button onClick={() => navigate("/checkout")} className="btn-primary w-full flex items-center justify-center gap-2 py-3 text-base">
              Proceed to Checkout <ArrowRight size={18} />
            </button>
            <Link href="/products" className="block text-center text-sm text-violet-600 hover:text-violet-700 mt-3">Continue Shopping</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
