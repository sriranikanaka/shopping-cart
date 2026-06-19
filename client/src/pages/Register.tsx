import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "../lib/auth";
import { toast } from "../lib/toast";

export default function Register() {
  const [, navigate] = useLocation();
  const { register } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "" });
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await register({ ...form, role: "customer" });
      toast("Account created! Welcome to Luxe Market!");
      navigate("/");
    } catch (err: any) {
      toast(err.message, "error");
    } finally { setLoading(false); }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-violet-600 rounded-xl flex items-center justify-center mx-auto mb-3">
            <span className="text-white font-bold text-xl">L</span>
          </div>
          <h1 className="text-2xl font-bold">Create account</h1>
          <p className="text-slate-500 mt-1">Join millions of shoppers on Luxe Market</p>
        </div>
        <div className="card p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Full Name</label>
              <input value={form.name} onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))} required placeholder="Priya Sharma" className="input mt-1" />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Email</label>
              <input value={form.email} onChange={(e) => setForm(f => ({ ...f, email: e.target.value }))} type="email" required placeholder="you@example.com" className="input mt-1" />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Phone</label>
              <input value={form.phone} onChange={(e) => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="+91-9876543210" className="input mt-1" />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Password</label>
              <input value={form.password} onChange={(e) => setForm(f => ({ ...f, password: e.target.value }))} type="password" required placeholder="Min 8 characters" className="input mt-1" minLength={6} />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-base">{loading ? "Creating..." : "Create Account"}</button>
          </form>
          <p className="mt-4 text-center text-sm text-slate-500">
            Already have an account? <Link href="/login" className="text-violet-600 hover:text-violet-700 font-medium">Sign in</Link>
          </p>
          <p className="mt-2 text-center text-sm text-slate-400">
            Want to sell? <Link href="/retailer/register" className="text-violet-600 hover:text-violet-700 font-medium">Register as Retailer</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
