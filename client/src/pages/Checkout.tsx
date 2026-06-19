import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth";
import { toast } from "../lib/toast";
import { MapPin, CreditCard, Banknote, Plus, ShoppingBag, Truck, CheckCircle } from "lucide-react";

export default function Checkout() {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const qc = useQueryClient();
  const [selectedAddr, setSelectedAddr] = useState<number | null>(null);
  const [payMethod, setPayMethod] = useState("COD");
  const [newAddr, setNewAddr] = useState({ label: "Home", street: "", city: "", state: "", zip: "", country: "India" });
  const [showAddrForm, setShowAddrForm] = useState(false);

  const { data: cart = [] } = useQuery({ queryKey: ["cart"], queryFn: () => api.get("/cart") });
  const { data: me } = useQuery({ queryKey: ["me"], queryFn: () => api.get("/auth/me") });
  const addresses = me?.user?.addresses || [];

  // ✅ Auto-select first address when addresses load
  useEffect(() => {
    if (addresses.length > 0 && selectedAddr === null) {
      const def = addresses.find((a: any) => a.isDefault) || addresses[0];
      setSelectedAddr(def.id);
    }
  }, [addresses]);

  const subtotal = cart.reduce((s: number, i: any) => s + parseFloat(i.price) * i.quantity, 0);
  const shipping = subtotal >= 999 ? 0 : 99;
  const total    = subtotal + shipping;

  const saveAddress = useMutation({
    mutationFn: () => api.post("/auth/address", newAddr),
    onSuccess: (addr) => {
      qc.invalidateQueries({ queryKey: ["me"] });
      setSelectedAddr(addr.id);
      setShowAddrForm(false);
      setNewAddr({ label: "Home", street: "", city: "", state: "", zip: "", country: "India" });
      toast("Address saved!");
    },
    onError: (e: any) => toast(e.message || "Failed to save address", "error"),
  });

  const placeOrder = useMutation({
    mutationFn: () => api.post("/orders", { addressId: selectedAddr, paymentMethod: payMethod }),
    onSuccess: (order) => {
      qc.invalidateQueries({ queryKey: ["cart"] });
      navigate(`/order-confirm/${order.id}`);
    },
    onError: (e: any) => toast(e.message || "Failed to place order", "error"),
  });

  // ✅ Button is disabled only if: cart empty, or order pending
  // If no addresses at all — still allow ordering (address is optional, COD)
  const canOrder = cart.length > 0 && !placeOrder.isPending;

  if (!user) return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center">
      <ShoppingBag size={48} className="mx-auto text-slate-300 mb-4" />
      <p className="text-lg font-semibold mb-2">Please login to checkout</p>
      <p className="text-slate-400 text-sm mb-6">You need an account to place orders</p>
      <a href="/login" className="btn-primary px-8 py-3 inline-block">Login</a>
    </div>
  );

  if (cart.length === 0) return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center">
      <ShoppingBag size={48} className="mx-auto text-slate-300 mb-4" />
      <p className="text-lg font-semibold mb-2">Your cart is empty</p>
      <a href="/products" className="btn-primary px-8 py-3 inline-block mt-4">Start Shopping</a>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Steps indicator */}
      <div className="flex items-center gap-3 mb-8">
        <div className="flex items-center gap-2 text-violet-600 font-semibold text-sm">
          <ShoppingBag size={16} /> Cart
        </div>
        <div className="flex-1 h-px bg-violet-200 dark:bg-violet-800" />
        <div className="flex items-center gap-2 text-violet-600 font-semibold text-sm">
          <MapPin size={16} /> Checkout
        </div>
        <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700" />
        <div className="flex items-center gap-2 text-slate-400 text-sm">
          <CheckCircle size={16} /> Confirmed
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">

          {/* ── Delivery Address ── */}
          <div className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold flex items-center gap-2 text-base">
                <MapPin size={18} className="text-violet-500" /> Delivery Address
              </h2>
              <button
                onClick={() => setShowAddrForm(!showAddrForm)}
                className="text-sm text-violet-600 hover:text-violet-700 flex items-center gap-1 font-medium"
              >
                <Plus size={14} /> Add New
              </button>
            </div>

            {addresses.length === 0 && !showAddrForm && (
              <div className="text-center py-4">
                <p className="text-slate-400 text-sm mb-3">No saved addresses. Add one to continue.</p>
                <button onClick={() => setShowAddrForm(true)} className="btn-primary text-sm py-2 px-4">
                  + Add Address
                </button>
              </div>
            )}

            <div className="space-y-3">
              {addresses.map((addr: any) => (
                <label
                  key={addr.id}
                  className={`flex gap-3 p-3 rounded-xl border cursor-pointer transition ${
                    selectedAddr === addr.id
                      ? "border-violet-500 bg-violet-50 dark:bg-violet-950/50"
                      : "border-slate-200 dark:border-slate-700 hover:border-violet-300"
                  }`}
                >
                  <input
                    type="radio" name="address"
                    checked={selectedAddr === addr.id}
                    onChange={() => setSelectedAddr(addr.id)}
                    className="mt-1 accent-violet-600"
                  />
                  <div className="flex-1">
                    <p className="font-semibold text-sm flex items-center gap-2">
                      {addr.label}
                      {addr.isDefault && <span className="badge bg-violet-100 text-violet-700 text-[10px]">Default</span>}
                    </p>
                    <p className="text-sm text-slate-500 mt-0.5">
                      {addr.street}, {addr.city}, {addr.state} — {addr.zip}
                    </p>
                  </div>
                </label>
              ))}
            </div>

            {/* New address form */}
            {showAddrForm && (
              <div className="mt-4 p-4 bg-slate-50 dark:bg-slate-800 rounded-xl space-y-3 border border-slate-200 dark:border-slate-700">
                <p className="font-semibold text-sm">New Address</p>
                <div className="grid grid-cols-2 gap-3">
                  <input value={newAddr.label} onChange={(e) => setNewAddr(a => ({ ...a, label: e.target.value }))} placeholder="Label (Home / Work)" className="input text-sm" />
                  <input value={newAddr.zip} onChange={(e) => setNewAddr(a => ({ ...a, zip: e.target.value }))} placeholder="PIN Code" className="input text-sm" />
                </div>
                <input value={newAddr.street} onChange={(e) => setNewAddr(a => ({ ...a, street: e.target.value }))} placeholder="Street Address" className="input text-sm" />
                <div className="grid grid-cols-2 gap-3">
                  <input value={newAddr.city} onChange={(e) => setNewAddr(a => ({ ...a, city: e.target.value }))} placeholder="City" className="input text-sm" />
                  <input value={newAddr.state} onChange={(e) => setNewAddr(a => ({ ...a, state: e.target.value }))} placeholder="State" className="input text-sm" />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => saveAddress.mutate()}
                    disabled={saveAddress.isPending || !newAddr.street || !newAddr.city || !newAddr.zip}
                    className="btn-primary text-sm py-2 px-4 disabled:opacity-50"
                  >
                    {saveAddress.isPending ? "Saving..." : "Save Address"}
                  </button>
                  <button onClick={() => setShowAddrForm(false)} className="btn-outline text-sm py-2 px-4">Cancel</button>
                </div>
              </div>
            )}
          </div>

          {/* ── Payment Method ── */}
          <div className="card p-5">
            <h2 className="font-bold flex items-center gap-2 mb-4 text-base">
              <CreditCard size={18} className="text-violet-500" /> Payment Method
            </h2>
            <div className="space-y-3">
              {[
                { value: "COD",  label: "Cash on Delivery",     icon: Banknote,    desc: "Pay when your order arrives" },
                { value: "UPI",  label: "UPI Payment",           icon: CreditCard,  desc: "GPay, PhonePe, Paytm" },
                { value: "CARD", label: "Credit / Debit Card",   icon: CreditCard,  desc: "Visa, Mastercard, RuPay" },
              ].map((m) => (
                <label
                  key={m.value}
                  className={`flex gap-3 p-3 rounded-xl border cursor-pointer transition ${
                    payMethod === m.value
                      ? "border-violet-500 bg-violet-50 dark:bg-violet-950/50"
                      : "border-slate-200 dark:border-slate-700 hover:border-violet-300"
                  }`}
                >
                  <input type="radio" name="payment" checked={payMethod === m.value} onChange={() => setPayMethod(m.value)} className="mt-1 accent-violet-600" />
                  <m.icon size={18} className="text-slate-400 mt-0.5 shrink-0" />
                  <div>
                    <p className="font-semibold text-sm">{m.label}</p>
                    <p className="text-xs text-slate-400">{m.desc}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* ── Shipping Info ── */}
          <div className="card p-4 flex items-center gap-3 bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800">
            <Truck size={20} className="text-green-600 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-green-700 dark:text-green-400">
                {subtotal >= 999 ? "🎉 You qualify for FREE shipping!" : `Add ₹${(999 - subtotal).toLocaleString()} more for FREE shipping`}
              </p>
              <p className="text-xs text-green-600/80">Estimated delivery: 3–5 business days</p>
            </div>
          </div>
        </div>

        {/* ── Order Summary ── */}
        <div>
          <div className="card p-5 sticky top-24">
            <h2 className="font-bold text-base mb-4">Order Summary</h2>

            {/* Cart items */}
            <div className="space-y-3 mb-4 max-h-52 overflow-y-auto">
              {cart.map((i: any) => {
                const img = Array.isArray(i.images) ? i.images[0] : i.images;
                return (
                  <div key={i.id} className="flex gap-3 items-center">
                    <img
                      src={img || "https://images.unsplash.com/photo-1560343090-f0409e92791a?w=80"}
                      alt={i.name}
                      className="w-12 h-12 rounded-lg object-cover shrink-0 bg-slate-100"
                      onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1560343090-f0409e92791a?w=80"; }}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-slate-700 dark:text-slate-200 line-clamp-2">{i.name}</p>
                      <p className="text-xs text-slate-400">Qty: {i.quantity}</p>
                    </div>
                    <p className="text-sm font-semibold shrink-0">₹{(parseFloat(i.price) * i.quantity).toLocaleString()}</p>
                  </div>
                );
              })}
            </div>

            {/* Totals */}
            <div className="border-t border-slate-200 dark:border-slate-700 pt-3 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Subtotal ({cart.length} items)</span>
                <span>₹{subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Shipping</span>
                <span className={shipping === 0 ? "text-green-600 font-medium" : ""}>
                  {shipping === 0 ? "FREE" : `₹${shipping}`}
                </span>
              </div>
              <div className="flex justify-between font-bold text-base border-t border-slate-200 dark:border-slate-700 pt-3 mt-1">
                <span>Total</span>
                <span className="text-violet-700">₹{total.toLocaleString()}</span>
              </div>
            </div>

            {/* Place Order button */}
            <button
              onClick={() => placeOrder.mutate()}
              disabled={!canOrder}
              className="btn-primary w-full mt-5 py-3 text-base font-bold disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {placeOrder.isPending ? (
                <><span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> Placing Order...</>
              ) : (
                <><CheckCircle size={18} /> Place Order — ₹{total.toLocaleString()}</>
              )}
            </button>

            <p className="text-xs text-slate-400 text-center mt-3">
              By placing this order you agree to our Terms &amp; Conditions
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
