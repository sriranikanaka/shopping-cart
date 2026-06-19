import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "../../lib/auth";
import { toast } from "../../lib/toast";
import { Store } from "lucide-react";

export default function RetailerLogin() {
  const [, navigate] = useLocation();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      toast("Welcome to Retailer Dashboard!");
      navigate("/retailer/dashboard");
    } catch (err: any) {
      toast(err.message, "error");
    } finally { setLoading(false); }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 to-indigo-100 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-violet-600 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <Store size={24} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold">Retailer Portal</h1>
          <p className="text-slate-500 mt-1">Sign in to manage your store</p>
        </div>
        <div className="card p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-medium">Email</label>
              <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required placeholder="store@example.com" className="input mt-1" />
            </div>
            <div>
              <label className="text-sm font-medium">Password</label>
              <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" required className="input mt-1" />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full py-3">{loading ? "Signing in..." : "Sign In"}</button>
          </form>
          <p className="mt-4 text-center text-sm text-slate-500">
            New seller? <Link href="/retailer/register" className="text-violet-600 font-medium">Register your store</Link>
          </p>
          <div className="mt-3 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
            <p className="text-xs text-amber-700 dark:text-amber-300">Demo: ravi@store.com / retailer123</p>
          </div>
        </div>
      </div>
    </div>
  );
}
