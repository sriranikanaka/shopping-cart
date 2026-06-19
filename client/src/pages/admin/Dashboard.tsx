import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { api } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import { toast } from "../../lib/toast";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { Users, Package, ShoppingBag, DollarSign, Store, CheckCircle, XCircle, LogOut, LayoutDashboard, Tag, Shield } from "lucide-react";

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-700",
  confirmed: "bg-blue-100 text-blue-700",
  shipped: "bg-indigo-100 text-indigo-700",
  delivered: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
};

export default function AdminDashboard() {
  const [tab, setTab] = useState<"overview" | "retailers" | "users" | "orders" | "categories">("overview");
  const { user, logout } = useAuth();
  const [, navigate] = useLocation();
  const qc = useQueryClient();
  const [newCat, setNewCat] = useState({ name: "", slug: "", icon: "", description: "" });

  const { data: stats } = useQuery({ queryKey: ["admin-stats"], queryFn: () => api.get("/admin/stats") });
  const { data: retailers = [] } = useQuery({ queryKey: ["admin-retailers"], queryFn: () => api.get("/admin/retailers"), enabled: tab === "retailers" });
  const { data: users = [] } = useQuery({ queryKey: ["admin-users"], queryFn: () => api.get("/admin/users"), enabled: tab === "users" });
  const { data: orders = [] } = useQuery({ queryKey: ["admin-orders"], queryFn: () => api.get("/admin/orders"), enabled: tab === "orders" });
  const { data: categories = [] } = useQuery({ queryKey: ["admin-categories"], queryFn: () => api.get("/admin/categories"), enabled: tab === "categories" });

  const updateRetailer = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) => api.put(`/admin/retailers/${id}/status`, { status }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-retailers"] }); qc.invalidateQueries({ queryKey: ["admin-stats"] }); toast("Retailer status updated!"); },
  });

  const updateOrderStatus = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) => api.put(`/admin/orders/${id}/status`, { status }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-orders"] }); toast("Order updated!"); },
  });

  const addCategory = useMutation({
    mutationFn: () => api.post("/admin/categories", newCat),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-categories"] }); toast("Category added!"); setNewCat({ name: "", slug: "", icon: "", description: "" }); },
  });

  if (!user || user.role !== "admin") return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900">
      <div className="text-center text-white">
        <p className="text-lg mb-4">Admin access required</p>
        <Link href="/admin/login" className="bg-violet-600 px-6 py-3 rounded-lg inline-block hover:bg-violet-700 transition">Admin Login</Link>
      </div>
    </div>
  );

  const TABS = [
    { key: "overview", label: "Overview", icon: LayoutDashboard },
    { key: "retailers", label: "Retailers", icon: Store },
    { key: "users", label: "Users", icon: Users },
    { key: "orders", label: "Orders", icon: ShoppingBag },
    { key: "categories", label: "Categories", icon: Tag },
  ];

  const statsCards = [
    { label: "Total Users", value: stats?.totalUsers || 0, icon: Users, color: "bg-blue-100 text-blue-600" },
    { label: "Total Orders", value: stats?.totalOrders || 0, icon: ShoppingBag, color: "bg-green-100 text-green-600" },
    { label: "Total Products", value: stats?.totalProducts || 0, icon: Package, color: "bg-violet-100 text-violet-600" },
    { label: "Total Revenue", value: `₹${(stats?.totalRevenue || 0).toLocaleString()}`, icon: DollarSign, color: "bg-amber-100 text-amber-600" },
    { label: "Pending Retailers", value: stats?.pendingRetailers || 0, icon: Store, color: "bg-red-100 text-red-600" },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex">
      {/* Sidebar */}
      <aside className="w-56 bg-slate-900 text-white fixed top-0 left-0 h-full flex flex-col z-10">
        <div className="p-4 border-b border-slate-700">
          <div className="flex items-center gap-2">
            <Shield size={20} className="text-violet-400" />
            <div>
              <p className="font-bold text-sm">Luxe Market</p>
              <p className="text-xs text-slate-400">Admin Panel</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {TABS.map(({ key, label, icon: Icon }) => (
            <button key={key} onClick={() => setTab(key as any)}
              className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition ${tab === key ? "bg-violet-600 text-white" : "text-slate-400 hover:bg-slate-800 hover:text-white"}`}>
              <Icon size={16} /> {label}
            </button>
          ))}
        </nav>
        <div className="p-3 border-t border-slate-700">
          <div className="px-3 py-2 mb-1">
            <p className="text-xs font-semibold text-slate-300 truncate">{user.name}</p>
            <p className="text-xs text-slate-500">Administrator</p>
          </div>
          <Link href="/" className="flex items-center gap-2 px-3 py-2 text-sm text-slate-400 hover:text-white">← Back to store</Link>
          <button onClick={() => { logout(); navigate("/admin/login"); }} className="flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:text-red-300 w-full">
            <LogOut size={14} /> Logout
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="ml-56 flex-1 p-6">

        {/* ── OVERVIEW ── */}
        {tab === "overview" && (
          <div>
            <h1 className="text-2xl font-bold mb-6">Platform Overview</h1>
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
              {statsCards.map((s) => (
                <div key={s.label} className="card p-4">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${s.color}`}>
                    <s.icon size={18} />
                  </div>
                  <p className="text-xl font-bold">{s.value}</p>
                  <p className="text-xs text-slate-500 mt-1">{s.label}</p>
                </div>
              ))}
            </div>
            {stats?.pendingRetailers > 0 && (
              <div className="card p-5 mb-6 border-l-4 border-amber-400">
                <p className="font-semibold text-amber-700 dark:text-amber-400">⚠️ {stats.pendingRetailers} retailer(s) awaiting approval</p>
                <button onClick={() => setTab("retailers")} className="text-sm text-violet-600 mt-1 hover:underline">Review now →</button>
              </div>
            )}
            <div className="card p-5">
              <h2 className="font-bold mb-4">Quick Stats</h2>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={[
                  { name: "Users", value: stats?.totalUsers || 0 },
                  { name: "Products", value: stats?.totalProducts || 0 },
                  { name: "Orders", value: stats?.totalOrders || 0 },
                ]}>
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="value" fill="#7c3aed" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* ── RETAILERS ── */}
        {tab === "retailers" && (
          <div>
            <h1 className="text-2xl font-bold mb-6">Retailer Management</h1>
            <div className="card overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 dark:bg-slate-700">
                  <tr>
                    {["Business", "Owner", "GST", "Status", "Joined", "Actions"].map(h => (
                      <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                  {retailers.map((r: any) => (
                    <tr key={r.id} className="hover:bg-slate-50 dark:hover:bg-slate-800 transition">
                      <td className="px-4 py-3 font-medium">{r.businessName}</td>
                      <td className="px-4 py-3">
                        <p>{r.userName}</p>
                        <p className="text-xs text-slate-400">{r.userEmail}</p>
                      </td>
                      <td className="px-4 py-3 text-slate-500 text-xs">{r.gstNumber || "—"}</td>
                      <td className="px-4 py-3">
                        <span className={`badge capitalize ${r.status === "approved" ? "bg-green-100 text-green-700" : r.status === "rejected" ? "bg-red-100 text-red-700" : "bg-yellow-100 text-yellow-700"}`}>
                          {r.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-400 text-xs">{new Date(r.createdAt).toLocaleDateString("en-IN")}</td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          {r.status !== "approved" && (
                            <button onClick={() => updateRetailer.mutate({ id: r.id, status: "approved" })}
                              className="flex items-center gap-1 px-2 py-1 bg-green-100 hover:bg-green-200 text-green-700 rounded text-xs font-medium transition">
                              <CheckCircle size={12} /> Approve
                            </button>
                          )}
                          {r.status !== "rejected" && (
                            <button onClick={() => updateRetailer.mutate({ id: r.id, status: "rejected" })}
                              className="flex items-center gap-1 px-2 py-1 bg-red-100 hover:bg-red-200 text-red-700 rounded text-xs font-medium transition">
                              <XCircle size={12} /> Reject
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {retailers.length === 0 && <p className="text-center py-8 text-slate-400">No retailers found</p>}
            </div>
          </div>
        )}

        {/* ── USERS ── */}
        {tab === "users" && (
          <div>
            <h1 className="text-2xl font-bold mb-6">User Management</h1>
            <div className="card overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 dark:bg-slate-700">
                  <tr>
                    {["ID", "Name", "Email", "Role", "Joined"].map(h => (
                      <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                  {users.map((u: any) => (
                    <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-slate-800 transition">
                      <td className="px-4 py-3 text-slate-400">#{u.id}</td>
                      <td className="px-4 py-3 font-medium">{u.name}</td>
                      <td className="px-4 py-3 text-slate-500">{u.email}</td>
                      <td className="px-4 py-3">
                        <span className={`badge capitalize ${u.role === "admin" ? "bg-purple-100 text-purple-700" : u.role === "retailer" ? "bg-blue-100 text-blue-700" : "bg-slate-100 text-slate-600"}`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-400 text-xs">{new Date(u.createdAt).toLocaleDateString("en-IN")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── ORDERS ── */}
        {tab === "orders" && (
          <div>
            <h1 className="text-2xl font-bold mb-6">All Orders</h1>
            <div className="card overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 dark:bg-slate-700">
                  <tr>
                    {["Order ID", "Customer", "Total", "Payment", "Status", "Date", "Update"].map(h => (
                      <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                  {orders.map((o: any) => (
                    <tr key={o.id} className="hover:bg-slate-50 dark:hover:bg-slate-800 transition">
                      <td className="px-4 py-3 font-medium">#{o.id}</td>
                      <td className="px-4 py-3 text-slate-500">User #{o.userId}</td>
                      <td className="px-4 py-3 font-semibold">₹{parseFloat(o.totalAmount).toLocaleString()}</td>
                      <td className="px-4 py-3 text-slate-400">{o.paymentMethod}</td>
                      <td className="px-4 py-3">
                        <span className={`badge capitalize ${STATUS_COLORS[o.status] || "bg-slate-100 text-slate-600"}`}>{o.status}</span>
                      </td>
                      <td className="px-4 py-3 text-slate-400 text-xs">{new Date(o.createdAt).toLocaleDateString("en-IN")}</td>
                      <td className="px-4 py-3">
                        <select value={o.status} onChange={(e) => updateOrderStatus.mutate({ id: o.id, status: e.target.value })}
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

        {/* ── CATEGORIES ── */}
        {tab === "categories" && (
          <div>
            <h1 className="text-2xl font-bold mb-6">Category Management</h1>
            <div className="card p-5 mb-6">
              <h2 className="font-bold mb-4">Add New Category</h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Name *</label>
                  <input value={newCat.name} onChange={(e) => setNewCat(c => ({ ...c, name: e.target.value }))} className="input mt-1" placeholder="Electronics" />
                </div>
                <div>
                  <label className="text-sm font-medium">Slug *</label>
                  <input value={newCat.slug} onChange={(e) => setNewCat(c => ({ ...c, slug: e.target.value }))} className="input mt-1" placeholder="electronics" />
                </div>
                <div>
                  <label className="text-sm font-medium">Icon (emoji)</label>
                  <input value={newCat.icon} onChange={(e) => setNewCat(c => ({ ...c, icon: e.target.value }))} className="input mt-1" placeholder="💻" />
                </div>
                <div>
                  <label className="text-sm font-medium">Description</label>
                  <input value={newCat.description} onChange={(e) => setNewCat(c => ({ ...c, description: e.target.value }))} className="input mt-1" />
                </div>
              </div>
              <button onClick={() => addCategory.mutate()} disabled={!newCat.name || !newCat.slug || addCategory.isPending} className="btn-primary mt-4">Add Category</button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {categories.map((c: any) => (
                <div key={c.id} className="card p-4 flex items-center gap-3">
                  <span className="text-3xl">{c.icon || "📦"}</span>
                  <div>
                    <p className="font-semibold">{c.name}</p>
                    <p className="text-xs text-slate-400">{c.slug}</p>
                    {c.description && <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{c.description}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
