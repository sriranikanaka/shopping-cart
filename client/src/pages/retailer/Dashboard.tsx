import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { api } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import { toast } from "../../lib/toast";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { Package, DollarSign, ShoppingBag, Clock, Plus, Edit2, Trash2, LogOut, LayoutDashboard, Tag } from "lucide-react";

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-700",
  confirmed: "bg-blue-100 text-blue-700",
  shipped: "bg-indigo-100 text-indigo-700",
  delivered: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
};

export default function RetailerDashboard() {
  const [tab, setTab] = useState<"overview" | "products" | "orders">("overview");
  const [showProductForm, setShowProductForm] = useState(false);
  const [editProduct, setEditProduct] = useState<any>(null);
  const [productForm, setProductForm] = useState({ name: "", description: "", price: "", comparePrice: "", categoryId: "1", stock: "", brand: "", images: [""] });
  const { user, logout } = useAuth();
  const [, navigate] = useLocation();
  const qc = useQueryClient();

  const { data: stats } = useQuery({ queryKey: ["retailer-stats"], queryFn: () => api.get("/retailer/stats") });
  const { data: products = [], isLoading: pl } = useQuery({ queryKey: ["retailer-products"], queryFn: () => api.get("/retailer/products"), enabled: tab === "products" });
  const { data: orders = [] } = useQuery({ queryKey: ["retailer-orders"], queryFn: () => api.get("/retailer/orders"), enabled: tab === "orders" });
  const { data: categories = [] } = useQuery({ queryKey: ["categories"], queryFn: () => api.get("/products/categories") });

  const saveProduct = useMutation({
    mutationFn: () => editProduct
      ? api.put(`/retailer/products/${editProduct.id}`, { ...productForm, categoryId: parseInt(productForm.categoryId), stock: parseInt(productForm.stock), images: productForm.images.filter(Boolean) })
      : api.post("/retailer/products", { ...productForm, categoryId: parseInt(productForm.categoryId), stock: parseInt(productForm.stock), images: productForm.images.filter(Boolean) }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["retailer-products"] }); toast(editProduct ? "Product updated!" : "Product added!"); setShowProductForm(false); setEditProduct(null); resetForm(); },
    onError: (e: any) => toast(e.message, "error"),
  });

  const deleteProduct = useMutation({
    mutationFn: (id: number) => api.delete(`/retailer/products/${id}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["retailer-products"] }); toast("Product removed"); },
  });

  const updateOrderStatus = useMutation({
    mutationFn: ({ orderId, status }: { orderId: number; status: string }) => api.put(`/retailer/orders/${orderId}/status`, { status }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["retailer-orders"] }); toast("Order status updated!"); },
  });

  function resetForm() {
    setProductForm({ name: "", description: "", price: "", comparePrice: "", categoryId: "1", stock: "", brand: "", images: [""] });
  }

  function openEdit(p: any) {
    setEditProduct(p);
    setProductForm({ name: p.name, description: p.description || "", price: p.price, comparePrice: p.comparePrice || "", categoryId: String(p.categoryId), stock: String(p.stock), brand: p.brand || "", images: (p.images as string[]) || [""] });
    setShowProductForm(true);
  }

  if (!user || user.role !== "retailer") return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <p className="text-lg mb-4">Retailer access required</p>
        <Link href="/retailer/login" className="btn-primary px-6 py-3 inline-block">Login</Link>
      </div>
    </div>
  );

  const TABS = [
    { key: "overview", label: "Overview", icon: LayoutDashboard },
    { key: "products", label: "Products", icon: Tag },
    { key: "orders", label: "Orders", icon: ShoppingBag },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex">
      {/* Sidebar */}
      <aside className="w-56 bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 fixed top-0 left-0 h-full flex flex-col z-10">
        <div className="p-4 border-b border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xs">L</span>
            </div>
            <div>
              <p className="font-bold text-sm">Luxe Market</p>
              <p className="text-xs text-slate-400">Retailer Portal</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {TABS.map(({ key, label, icon: Icon }) => (
            <button key={key} onClick={() => setTab(key as any)}
              className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition ${tab === key ? "bg-violet-600 text-white" : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"}`}>
              <Icon size={16} /> {label}
            </button>
          ))}
        </nav>
        <div className="p-3 border-t border-slate-200 dark:border-slate-700">
          <div className="px-3 py-2 mb-2">
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 truncate">{user.name}</p>
            <p className="text-xs text-slate-400">{user.retailer?.status === "approved" ? "✅ Approved" : "⏳ Pending"}</p>
          </div>
          <Link href="/" className="flex items-center gap-2 px-3 py-2 text-sm text-slate-500 hover:text-slate-700 dark:hover:text-slate-300">← Back to store</Link>
          <button onClick={() => { logout(); navigate("/retailer/login"); }} className="flex items-center gap-2 px-3 py-2 text-sm text-red-500 hover:text-red-700 w-full">
            <LogOut size={14} /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="ml-56 flex-1 p-6">

        {/* ── OVERVIEW ── */}
        {tab === "overview" && (
          <div>
            <h1 className="text-2xl font-bold mb-6">Dashboard Overview</h1>
            {user.retailer?.status === "pending" && (
              <div className="mb-6 p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl">
                <p className="text-amber-800 dark:text-amber-200 font-medium">⏳ Your account is pending admin approval. Products won't be visible until approved.</p>
              </div>
            )}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {[
                { label: "Total Products", value: stats?.totalProducts || 0, icon: Package, color: "bg-blue-100 text-blue-600" },
                { label: "Total Revenue", value: `₹${(stats?.totalRevenue || 0).toLocaleString()}`, icon: DollarSign, color: "bg-green-100 text-green-600" },
                { label: "Pending Orders", value: stats?.pendingOrders || 0, icon: Clock, color: "bg-yellow-100 text-yellow-600" },
                { label: "Store Status", value: user.retailer?.status || "pending", icon: ShoppingBag, color: "bg-violet-100 text-violet-600" },
              ].map((s) => (
                <div key={s.label} className="card p-5">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${s.color}`}>
                    <s.icon size={20} />
                  </div>
                  <p className="text-2xl font-bold capitalize">{s.value}</p>
                  <p className="text-sm text-slate-500 mt-1">{s.label}</p>
                </div>
              ))}
            </div>
            {stats?.monthlyRevenue?.length > 0 && (
              <div className="card p-5">
                <h2 className="font-bold mb-4">Monthly Revenue</h2>
                <ResponsiveContainer width="100%" height={240}>
                  <AreaChart data={[...stats.monthlyRevenue].reverse()}>
                    <XAxis dataKey="month" tickFormatter={(v) => new Date(v).toLocaleDateString("en-IN", { month: "short" })} tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                    <Tooltip formatter={(v: any) => [`₹${parseFloat(v).toLocaleString()}`, "Revenue"]} />
                    <Area type="monotone" dataKey="revenue" stroke="#7c3aed" fill="#ede9fe" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        )}

        {/* ── PRODUCTS ── */}
        {tab === "products" && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-2xl font-bold">My Products</h1>
              <button onClick={() => { setShowProductForm(true); setEditProduct(null); resetForm(); }} className="btn-primary flex items-center gap-2">
                <Plus size={16} /> Add Product
              </button>
            </div>

            {showProductForm && (
              <div className="card p-6 mb-6">
                <h2 className="font-bold mb-4">{editProduct ? "Edit Product" : "Add New Product"}</h2>
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="text-sm font-medium">Product Name *</label>
                    <input value={productForm.name} onChange={(e) => setProductForm(f => ({ ...f, name: e.target.value }))} className="input mt-1" />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Price (₹) *</label>
                    <input value={productForm.price} onChange={(e) => setProductForm(f => ({ ...f, price: e.target.value }))} type="number" className="input mt-1" />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Compare Price (₹)</label>
                    <input value={productForm.comparePrice} onChange={(e) => setProductForm(f => ({ ...f, comparePrice: e.target.value }))} type="number" className="input mt-1" />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Stock *</label>
                    <input value={productForm.stock} onChange={(e) => setProductForm(f => ({ ...f, stock: e.target.value }))} type="number" className="input mt-1" />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Brand</label>
                    <input value={productForm.brand} onChange={(e) => setProductForm(f => ({ ...f, brand: e.target.value }))} className="input mt-1" />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Category</label>
                    <select value={productForm.categoryId} onChange={(e) => setProductForm(f => ({ ...f, categoryId: e.target.value }))} className="input mt-1">
                      {categories.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Image URL</label>
                    <input value={productForm.images[0]} onChange={(e) => setProductForm(f => ({ ...f, images: [e.target.value] }))} className="input mt-1" placeholder="https://..." />
                  </div>
                  <div className="col-span-2">
                    <label className="text-sm font-medium">Description</label>
                    <textarea value={productForm.description} onChange={(e) => setProductForm(f => ({ ...f, description: e.target.value }))} className="input mt-1 h-20 resize-none" />
                  </div>
                </div>
                <div className="flex gap-3 mt-4">
                  <button onClick={() => saveProduct.mutate()} disabled={saveProduct.isPending || !productForm.name} className="btn-primary">
                    {saveProduct.isPending ? "Saving..." : "Save Product"}
                  </button>
                  <button onClick={() => { setShowProductForm(false); setEditProduct(null); }} className="btn-outline">Cancel</button>
                </div>
              </div>
            )}

            {pl ? <div className="text-slate-400 text-center py-8">Loading...</div> : (
              <div className="card overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 dark:bg-slate-700">
                    <tr>
                      {["Product", "Price", "Stock", "Status", "Actions"].map(h => (
                        <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                    {products.map((p: any) => {
                      const img = Array.isArray(p.images) ? p.images[0] : p.images;
                      return (
                        <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-800 transition">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <img src={img || "https://images.unsplash.com/photo-1560343090-f0409e92791a?w=100"} alt="" className="w-10 h-10 rounded-lg object-cover"
                                onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1560343090-f0409e92791a?w=100"; }} />
                              <div>
                                <p className="font-medium line-clamp-1">{p.name}</p>
                                <p className="text-xs text-slate-400">{p.brand}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 font-semibold">₹{parseFloat(p.price).toLocaleString()}</td>
                          <td className="px-4 py-3">
                            <span className={`badge ${p.stock <= 5 ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"}`}>{p.stock}</span>
                          </td>
                          <td className="px-4 py-3">
                            <span className={`badge ${p.isActive ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-500"}`}>{p.isActive ? "Active" : "Inactive"}</span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex gap-2">
                              <button onClick={() => openEdit(p)} className="p-1.5 hover:bg-violet-50 dark:hover:bg-violet-900/20 rounded text-violet-600"><Edit2 size={14} /></button>
                              <button onClick={() => deleteProduct.mutate(p.id)} className="p-1.5 hover:bg-red-50 dark:hover:bg-red-900/20 rounded text-red-500"><Trash2 size={14} /></button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {products.length === 0 && <p className="text-center py-8 text-slate-400">No products yet. Add your first product!</p>}
              </div>
            )}
          </div>
        )}

        {/* ── ORDERS ── */}
        {tab === "orders" && (
          <div>
            <h1 className="text-2xl font-bold mb-6">Order Management</h1>
            <div className="card overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 dark:bg-slate-700">
                  <tr>
                    {["Order ID", "Product", "Qty", "Amount", "Status", "Date", "Update"].map(h => (
                      <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                  {orders.map((o: any, i: number) => (
                    <tr key={i} className="hover:bg-slate-50 dark:hover:bg-slate-800 transition">
                      <td className="px-4 py-3 font-medium">#{o.orderId}</td>
                      <td className="px-4 py-3 max-w-[160px]"><p className="line-clamp-1">{o.productName}</p></td>
                      <td className="px-4 py-3">{o.quantity}</td>
                      <td className="px-4 py-3 font-semibold">₹{(parseFloat(o.price) * o.quantity).toLocaleString()}</td>
                      <td className="px-4 py-3">
                        <span className={`badge capitalize ${STATUS_COLORS[o.status] || "bg-slate-100 text-slate-600"}`}>{o.status}</span>
                      </td>
                      <td className="px-4 py-3 text-slate-400 text-xs">{new Date(o.createdAt).toLocaleDateString("en-IN")}</td>
                      <td className="px-4 py-3">
                        <select value={o.status} onChange={(e) => updateOrderStatus.mutate({ orderId: o.orderId, status: e.target.value })}
                          className="text-xs border border-slate-300 dark:border-slate-600 rounded-lg px-2 py-1 bg-white dark:bg-slate-800 focus:outline-none">
                          {["pending", "confirmed", "shipped", "delivered", "cancelled"].map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {orders.length === 0 && <p className="text-center py-8 text-slate-400">No orders yet</p>}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
