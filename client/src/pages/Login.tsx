import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "../lib/auth";
import { toast } from "../lib/toast";
import { Eye, EyeOff } from "lucide-react";

export default function Login() {
  const [, navigate] = useLocation();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(email, password);
      toast("Welcome back!");
      // Redirect based on role
      if (user.role === "admin")    navigate("/admin");
      else if (user.role === "retailer") navigate("/retailer/dashboard");
      else navigate("/");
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
          <h1 className="text-2xl font-bold">Welcome back</h1>
          <p className="text-slate-500 mt-1">Sign in to your Luxe Market account</p>
        </div>

        <div className="card p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Email</label>
              <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required placeholder="you@example.com" className="input mt-1" />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Password</label>
              <div className="relative mt-1">
                <input value={password} onChange={(e) => setPassword(e.target.value)} type={showPw ? "text" : "password"} required placeholder="••••••••" className="input pr-10" />
                <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-base">{loading ? "Signing in..." : "Sign In"}</button>
          </form>

          <div className="mt-6 text-center text-sm text-slate-500">
            Don't have an account? <Link href="/register" className="text-violet-600 hover:text-violet-700 font-medium">Register</Link>
          </div>
          <div className="mt-2 text-center text-sm text-slate-400">
            Are you a seller? <Link href="/retailer/login" className="text-violet-600 hover:text-violet-700 font-medium">Retailer Login</Link>
          </div>
        </div>

        {/* Demo credentials */}
        <div className="mt-4 card p-4 bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
          <p className="text-xs font-bold text-blue-700 dark:text-blue-300 mb-3">🎯 Demo Credentials — Click to fill</p>
          <div className="space-y-2">
            {[
              { label: "👤 Customer", email: "customer@luxemarket.com", password: "password123" },
              { label: "🛡️ Admin",    email: "admin@luxemarket.com",    password: "admin123" },
              { label: "🏪 Retailer", email: "ravi@store.com",          password: "retailer123" },
            ].map((cred) => (
              <button
                key={cred.email}
                type="button"
                onClick={() => { setEmail(cred.email); setPassword(cred.password); }}
                className="w-full text-left px-3 py-2 rounded-lg bg-white dark:bg-blue-900/30 border border-blue-200 dark:border-blue-700 hover:border-violet-400 hover:bg-violet-50 dark:hover:bg-violet-900/20 transition"
              >
                <p className="text-xs font-semibold text-blue-700 dark:text-blue-300">{cred.label}</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{cred.email}</p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
