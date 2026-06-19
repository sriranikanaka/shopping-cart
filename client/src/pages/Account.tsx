import { useState, useMemo } from "react";
import { useParams, Link, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth";
import { toast } from "../lib/toast";
import { ProductCard } from "../components/ui/ProductCard";
import {
  User, Package, Heart, MapPin, Star, Settings, LogOut,
  ChevronDown, ChevronUp, RotateCcw, Printer, XCircle,
  Search, Filter, Truck, CheckCircle, Clock, ShoppingBag,
  Calendar, CreditCard, Home,
} from "lucide-react";

// ── Status config ─────────────────────────────────────────────────────────────
const STATUS_CFG: Record<string, { color: string; dot: string; label: string }> = {
  pending:   { color: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",   dot: "bg-amber-400",  label: "Pending" },
  confirmed: { color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",       dot: "bg-blue-500",   label: "Confirmed" },
  shipped:   { color: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400", dot: "bg-indigo-500", label: "Shipped" },
  delivered: { color: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",   dot: "bg-green-500",  label: "Delivered" },
  cancelled: { color: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",           dot: "bg-red-400",    label: "Cancelled" },
};

const TRACK_STEPS = [
  { key: "pending",   label: "Order Placed",      icon: ShoppingBag },
  { key: "confirmed", label: "Confirmed",          icon: CheckCircle },
  { key: "shipped",   label: "Shipped",            icon: Truck },
  { key: "delivered", label: "Delivered",          icon: Home },
];

function estimatedDelivery(createdAt: string) {
  const d = new Date(createdAt);
  d.setDate(d.getDate() + 5);
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

// ── Order Card ────────────────────────────────────────────────────────────────
function OrderCard({ order, onCancel, onReorder }: { order: any; onCancel: (id: number) => void; onReorder: (order: any) => void }) {
  const [open, setOpen] = useState(false);
  const cfg      = STATUS_CFG[order.status] || STATUS_CFG.pending;
  const stepIdx  = TRACK_STEPS.findIndex(s => s.key === order.status);
  const isCancelled = order.status === "cancelled";
  const totalAmt = parseFloat(order.total_amount || order.totalAmount || "0") || 0;

  function printInvoice() {
    const win = window.open("", "_blank");
    if (!win) return;
    win.document.write(`
      <html><head><title>Invoice #${order.id}</title>
      <style>body{font-family:sans-serif;padding:32px;color:#1e293b}h1{color:#7c3aed}table{width:100%;border-collapse:collapse;margin:16px 0}th,td{text-align:left;padding:8px;border-bottom:1px solid #e2e8f0}th{background:#f8fafc}.total{font-weight:700;font-size:18px}.footer{margin-top:32px;font-size:12px;color:#94a3b8}</style>
      </head><body>
      <h1>Luxe Market — Invoice</h1>
      <p><b>Order #${order.id}</b> &nbsp;·&nbsp; ${new Date(order.created_at || order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</p>
      <p>Payment: ${order.payment_method || order.paymentMethod || "COD"} &nbsp;·&nbsp; Status: ${order.status}</p>
      <table><tr><th>Product</th><th>Qty</th><th>Price</th><th>Total</th></tr>
      ${(order.items || []).map((i: any) => `<tr><td>${i.name}</td><td>${i.quantity}</td><td>₹${parseFloat(i.price).toLocaleString()}</td><td>₹${(parseFloat(i.price) * i.quantity).toLocaleString()}</td></tr>`).join("")}
      </table>
      <p class="total">Grand Total: ₹${totalAmt.toLocaleString()}</p>
      <p class="footer">Thank you for shopping with Luxe Market!</p>
      </body></html>
    `);
    win.document.close();
    win.print();
  }

  return (
    <div className={`card overflow-hidden transition-all duration-200 hover:shadow-lg ${isCancelled ? "opacity-75" : ""}`}>
      {/* ── Header ── */}
      <div className="p-4 md:p-5">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          {/* Left: order info */}
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-violet-100 dark:bg-violet-900/40 rounded-xl flex items-center justify-center shrink-0">
              <Package size={18} className="text-violet-600" />
            </div>
            <div>
              <p className="font-bold text-slate-800 dark:text-white">Order #{order.id}</p>
              <div className="flex items-center gap-3 mt-0.5 flex-wrap">
                <span className="text-xs text-slate-400 flex items-center gap-1">
                  <Calendar size={11} /> {new Date(order.created_at || order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                </span>
                <span className="text-xs text-slate-400 flex items-center gap-1">
                  <CreditCard size={11} /> {order.payment_method || order.paymentMethod || "COD"}
                </span>
                {!isCancelled && (
                  <span className="text-xs text-slate-400 flex items-center gap-1">
                    <Truck size={11} /> Est. {estimatedDelivery(order.created_at || order.createdAt)}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Right: status + amount */}
          <div className="flex items-center gap-3 flex-wrap">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${cfg.color}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
              {cfg.label}
            </span>
            <span className="font-bold text-violet-700 dark:text-violet-400 text-base">
              ₹{totalAmt.toLocaleString("en-IN", { minimumFractionDigits: 0 })}
            </span>
          </div>
        </div>

        {/* ── Tracking Timeline (not for cancelled) ── */}
        {!isCancelled && (
          <div className="mt-4 mb-3">
            <div className="flex items-center justify-between relative">
              {/* Progress line background */}
              <div className="absolute top-4 left-0 right-0 h-0.5 bg-slate-200 dark:bg-slate-700 z-0" />
              {/* Progress line fill */}
              <div
                className="absolute top-4 left-0 h-0.5 bg-violet-500 z-0 transition-all duration-700"
                style={{ width: stepIdx >= 0 ? `${(stepIdx / (TRACK_STEPS.length - 1)) * 100}%` : "0%" }}
              />
              {TRACK_STEPS.map((step, i) => {
                const done    = i <= stepIdx;
                const current = i === stepIdx;
                const Icon    = step.icon;
                return (
                  <div key={step.key} className="flex flex-col items-center gap-1 relative z-10">
                    <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all ${
                      done
                        ? "bg-violet-600 border-violet-600 text-white shadow-md"
                        : "bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-600 text-slate-400"
                    } ${current ? "ring-2 ring-violet-300 ring-offset-1" : ""}`}>
                      {done ? <Icon size={14} /> : <span className="text-[10px] font-bold">{i + 1}</span>}
                    </div>
                    <span className={`text-[10px] font-semibold text-center hidden sm:block whitespace-nowrap ${done ? "text-violet-600" : "text-slate-400"}`}>
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── Product thumbnails ── */}
        <div className="flex items-center gap-2 mt-3 flex-wrap">
          <div className="flex -space-x-2">
            {(order.items || []).slice(0, 5).map((item: any, idx: number) => {
              const img = Array.isArray(item.images) ? item.images[0] : item.images;
              return (
                <img key={idx} src={img || "https://images.unsplash.com/photo-1560343090-f0409e92791a?w=80"}
                  alt={item.name} className="w-10 h-10 rounded-lg object-cover border-2 border-white dark:border-slate-800"
                  onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1560343090-f0409e92791a?w=80"; }} />
              );
            })}
            {(order.items || []).length > 5 && (
              <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-700 border-2 border-white dark:border-slate-800 flex items-center justify-center text-xs font-bold text-slate-500">
                +{order.items.length - 5}
              </div>
            )}
          </div>
          <span className="text-xs text-slate-500">{(order.items || []).length} item{(order.items || []).length > 1 ? "s" : ""}</span>
          {order.tracking_number || order.trackingNumber ? (
            <span className="text-xs text-violet-500 font-medium">🔖 {order.tracking_number || order.trackingNumber}</span>
          ) : null}
        </div>

        {/* ── Action buttons ── */}
        <div className="flex items-center gap-2 mt-4 flex-wrap">
          <button
            onClick={() => setOpen(!open)}
            className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-700 hover:bg-violet-50 dark:hover:bg-violet-900/30 text-slate-600 dark:text-slate-300 hover:text-violet-700 transition"
          >
            {open ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
            {open ? "Hide Details" : "View Details"}
          </button>

          <button
            onClick={() => onReorder(order)}
            className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-violet-50 dark:bg-violet-900/30 text-violet-700 dark:text-violet-400 hover:bg-violet-100 transition"
          >
            <RotateCcw size={13} /> Reorder
          </button>

          <button
            onClick={printInvoice}
            className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 transition"
          >
            <Printer size={13} /> Invoice
          </button>

          {order.status === "pending" && (
            <button
              onClick={() => onCancel(order.id)}
              className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-600 hover:bg-red-100 transition ml-auto"
            >
              <XCircle size={13} /> Cancel Order
            </button>
          )}

          {order.status === "delivered" && (
            <Link
              href="/products"
              className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-900/20 text-amber-600 hover:bg-amber-100 transition"
            >
              <Star size={13} /> Rate & Review
            </Link>
          )}
        </div>
      </div>

      {/* ── Expanded Details ── */}
      {open && (
        <div className="border-t border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 p-4 md:p-5 space-y-4 animate-fade-in">
          {/* Items list */}
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500 mb-3">Items Ordered</p>
            <div className="space-y-3">
              {(order.items || []).map((item: any, idx: number) => {
                const img   = Array.isArray(item.images) ? item.images[0] : item.images;
                const price = parseFloat(item.price) || 0;
                const qty   = parseInt(item.quantity) || 1;
                return (
                  <div key={idx} className="flex gap-3 items-center bg-white dark:bg-slate-800 rounded-xl p-3 shadow-sm">
                    <img src={img || "https://images.unsplash.com/photo-1560343090-f0409e92791a?w=80"}
                      alt={item.name} className="w-14 h-14 rounded-xl object-cover shrink-0"
                      onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1560343090-f0409e92791a?w=80"; }} />
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm line-clamp-2 text-slate-800 dark:text-white">{item.name}</p>
                      <div className="flex gap-3 mt-1">
                        {item.selected_size  && <span className="text-xs text-slate-400">Size: {item.selected_size}</span>}
                        {item.selected_color && <span className="text-xs text-slate-400">Color: {item.selected_color}</span>}
                        <span className="text-xs text-slate-400">Qty: {qty}</span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-bold text-sm">₹{(price * qty).toLocaleString()}</p>
                      <p className="text-xs text-slate-400">₹{price.toLocaleString()} each</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Summary row */}
          <div className="flex flex-wrap gap-4 pt-2 border-t border-slate-200 dark:border-slate-700">
            <div className="bg-white dark:bg-slate-800 rounded-xl px-4 py-3 flex-1 min-w-[140px]">
              <p className="text-xs text-slate-400 mb-1">Order Total</p>
              <p className="font-bold text-violet-700 dark:text-violet-400 text-lg">₹{totalAmt.toLocaleString()}</p>
            </div>
            <div className="bg-white dark:bg-slate-800 rounded-xl px-4 py-3 flex-1 min-w-[140px]">
              <p className="text-xs text-slate-400 mb-1">Payment</p>
              <p className="font-semibold text-sm">{order.payment_method || order.paymentMethod || "COD"}</p>
              <p className={`text-xs mt-0.5 ${order.payment_status === "paid" ? "text-green-600" : "text-amber-600"}`}>
                {order.payment_status === "paid" ? "✅ Paid" : "⏳ Pending"}
              </p>
            </div>
            {!isCancelled && (
              <div className="bg-white dark:bg-slate-800 rounded-xl px-4 py-3 flex-1 min-w-[140px]">
                <p className="text-xs text-slate-400 mb-1">Est. Delivery</p>
                <p className="font-semibold text-sm">{estimatedDelivery(order.created_at || order.createdAt)}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Main Account Component ─────────────────────────────────────────────────────
export default function Account() {
  const { tab = "profile" } = useParams<{ tab?: string }>();
  const [, navigate]        = useLocation();
  const { user, logout }    = useAuth();
  const qc                  = useQueryClient();
  const [profileForm, setProfileForm] = useState({ name: user?.name || "", phone: user?.phone || "" });
  const [orderSearch, setOrderSearch] = useState("");
  const [orderFilter, setOrderFilter] = useState("all");

  const { data: orders = [] }       = useQuery({ queryKey: ["orders"],         queryFn: () => api.get("/orders"),                          enabled: tab === "orders"          && !!user });
  const { data: wishlist = [] }     = useQuery({ queryKey: ["wishlist"],        queryFn: () => api.get("/cart/wishlist"),                    enabled: tab === "wishlist"         && !!user });
  const { data: recentlyViewed = [] }= useQuery({ queryKey: ["recently-viewed"],queryFn: () => api.get("/products/user/recently-viewed"),    enabled: tab === "recently-viewed" && !!user });

  const updateProfile = useMutation({
    mutationFn: () => api.put("/auth/profile", profileForm),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["me"] }); toast("Profile updated!"); },
  });

  const cancelOrder = useMutation({
    mutationFn: (id: number) => api.patch(`/orders/${id}/cancel`, {}),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["orders"] }); toast("Order cancelled"); },
    onError: (e: any) => toast(e.message, "error"),
  });

  const reorder = useMutation({
    mutationFn: async (order: any) => {
      for (const item of order.items || []) {
        await api.post("/cart", { productId: item.product_id || item.productId, quantity: item.quantity });
      }
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["cart"] }); toast("Items added to cart! 🛒"); navigate("/cart"); },
    onError:   () => toast("Could not reorder", "error"),
  });

  // Filtered + searched orders
  const filteredOrders = useMemo(() => {
    let list = [...orders];
    if (orderFilter !== "all") list = list.filter((o: any) => o.status === orderFilter);
    if (orderSearch.trim()) {
      const q = orderSearch.toLowerCase();
      list = list.filter((o: any) =>
        String(o.id).includes(q) ||
        (o.items || []).some((i: any) => i.name?.toLowerCase().includes(q))
      );
    }
    return list;
  }, [orders, orderFilter, orderSearch]);

  if (!user) return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center">
      <p className="text-xl mb-4">Please login to view your account</p>
      <Link href="/login" className="btn-primary px-8 py-3 inline-block">Login</Link>
    </div>
  );

  const NAV = [
    { tab: "profile",        label: "Profile",         icon: User },
    { tab: "orders",         label: "My Orders",       icon: Package },
    { tab: "wishlist",       label: "Wishlist",        icon: Heart },
    { tab: "addresses",      label: "Addresses",       icon: MapPin },
    { tab: "recently-viewed",label: "Recently Viewed", icon: Star },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex gap-8">
        {/* ── Sidebar ── */}
        <aside className="hidden md:block w-52 shrink-0">
          <div className="card p-4">
            <div className="flex items-center gap-3 pb-4 mb-4 border-b border-slate-200 dark:border-slate-700">
              <div className="w-10 h-10 bg-violet-100 dark:bg-violet-900 rounded-full flex items-center justify-center font-bold text-violet-700 dark:text-violet-300 text-lg">
                {user.name[0].toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-sm truncate">{user.name}</p>
                <p className="text-xs text-slate-400 truncate">{user.email}</p>
              </div>
            </div>
            <nav className="space-y-1">
              {NAV.map(({ tab: t, label, icon: Icon }) => (
                <Link key={t} href={`/account/${t}`}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition ${tab === t ? "bg-violet-600 text-white" : "hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300"}`}>
                  <Icon size={15} /> {label}
                </Link>
              ))}
              <button onClick={() => { logout(); navigate("/"); }}
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 w-full transition">
                <LogOut size={15} /> Logout
              </button>
            </nav>
          </div>
        </aside>

        {/* ── Mobile tab bar ── */}
        <div className="md:hidden w-full mb-4">
          <div className="flex overflow-x-auto gap-2 pb-2">
            {NAV.map(({ tab: t, label }) => (
              <Link key={t} href={`/account/${t}`}
                className={`px-4 py-2 rounded-full text-sm whitespace-nowrap font-medium transition shrink-0 ${tab === t ? "bg-violet-600 text-white" : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"}`}>
                {label}
              </Link>
            ))}
          </div>
        </div>

        {/* ── Content ── */}
        <main className="flex-1 min-w-0">

          {/* Profile */}
          {tab === "profile" && (
            <div className="card p-6">
              <h2 className="font-bold text-lg mb-5 flex items-center gap-2"><Settings size={18} /> Profile Settings</h2>
              <div className="space-y-4 max-w-md">
                <div>
                  <label className="text-sm font-medium text-slate-600 dark:text-slate-400">Full Name</label>
                  <input value={profileForm.name} onChange={(e) => setProfileForm(f => ({ ...f, name: e.target.value }))} className="input mt-1" />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-600 dark:text-slate-400">Phone</label>
                  <input value={profileForm.phone} onChange={(e) => setProfileForm(f => ({ ...f, phone: e.target.value }))} className="input mt-1" />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-600 dark:text-slate-400">Email</label>
                  <input value={user.email} disabled className="input mt-1 opacity-60 cursor-not-allowed" />
                </div>
                <button onClick={() => updateProfile.mutate()} disabled={updateProfile.isPending} className="btn-primary">
                  {updateProfile.isPending ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </div>
          )}

          {/* ── My Orders ── */}
          {tab === "orders" && (
            <div>
              <div className="flex items-center justify-between mb-5 gap-3 flex-wrap">
                <h2 className="font-bold text-lg flex items-center gap-2">
                  <Package size={20} className="text-violet-600" /> My Orders
                  {orders.length > 0 && <span className="badge bg-violet-100 text-violet-700 ml-1">{orders.length}</span>}
                </h2>
              </div>

              {/* Search + Filter bar */}
              {orders.length > 0 && (
                <div className="flex gap-3 mb-5 flex-wrap">
                  <div className="relative flex-1 min-w-[180px]">
                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      value={orderSearch}
                      onChange={(e) => setOrderSearch(e.target.value)}
                      placeholder="Search by order ID or product..."
                      className="input pl-8 text-sm py-2"
                    />
                  </div>
                  <div className="relative">
                    <Filter size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <select
                      value={orderFilter}
                      onChange={(e) => setOrderFilter(e.target.value)}
                      className="input pl-8 text-sm py-2 pr-8 min-w-[140px]"
                    >
                      <option value="all">All Status</option>
                      <option value="pending">🟡 Pending</option>
                      <option value="confirmed">🔵 Confirmed</option>
                      <option value="shipped">🟣 Shipped</option>
                      <option value="delivered">🟢 Delivered</option>
                      <option value="cancelled">🔴 Cancelled</option>
                    </select>
                  </div>
                </div>
              )}

              {filteredOrders.length === 0 ? (
                <div className="text-center py-20 text-slate-400">
                  <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Package size={36} className="opacity-30" />
                  </div>
                  <p className="text-lg font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {orders.length === 0 ? "No orders yet" : "No matching orders"}
                  </p>
                  <p className="text-sm mb-6">
                    {orders.length === 0 ? "Start shopping to see your orders here" : "Try a different search or filter"}
                  </p>
                  {orders.length === 0 && (
                    <Link href="/products" className="btn-primary inline-block px-6 py-2">Start Shopping</Link>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredOrders.map((order: any) => (
                    <OrderCard
                      key={order.id}
                      order={order}
                      onCancel={(id) => cancelOrder.mutate(id)}
                      onReorder={(o) => reorder.mutate(o)}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Wishlist */}
          {tab === "wishlist" && (
            <div>
              <h2 className="font-bold text-lg mb-5 flex items-center gap-2"><Heart size={18} className="text-rose-500" /> Wishlist</h2>
              {wishlist.length === 0 ? (
                <div className="text-center py-16 text-slate-400">
                  <Heart size={48} className="mx-auto mb-3 opacity-30" />
                  <p>Your wishlist is empty</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {wishlist.map((item: any) => (
                    <ProductCard key={item.id} product={{ id: item.productId, name: item.name, price: item.price, images: item.images, avgRating: item.avgRating, reviewCount: 0, stock: 10, comparePrice: undefined }} />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Addresses */}
          {tab === "addresses" && (
            <div className="card p-6">
              <h2 className="font-bold text-lg mb-5 flex items-center gap-2"><MapPin size={18} className="text-violet-500" /> Saved Addresses</h2>
              {!user.addresses?.length ? (
                <p className="text-slate-400 text-sm">No saved addresses. Add one during checkout.</p>
              ) : (
                <div className="space-y-3">
                  {user.addresses?.map((addr: any) => (
                    <div key={addr.id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 flex items-start gap-3">
                      <MapPin size={16} className="text-violet-500 mt-0.5 shrink-0" />
                      <div>
                        <p className="font-semibold text-sm mb-0.5">
                          {addr.label}
                          {addr.isDefault && <span className="badge bg-violet-100 text-violet-700 ml-2 text-[10px]">Default</span>}
                        </p>
                        <p className="text-sm text-slate-500">{addr.street}, {addr.city}, {addr.state} — {addr.zip}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Recently Viewed */}
          {tab === "recently-viewed" && (
            <div>
              <h2 className="font-bold text-lg mb-5 flex items-center gap-2"><Clock size={18} className="text-slate-500" /> Recently Viewed</h2>
              {recentlyViewed.length === 0 ? (
                <p className="text-slate-400 text-sm text-center py-16">No recently viewed products</p>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {recentlyViewed.map((p: any) => p && <ProductCard key={p.id} product={p} />)}
                </div>
              )}
            </div>
          )}

        </main>
      </div>
    </div>
  );
}
