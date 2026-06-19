import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "../../lib/auth";
import { toast } from "../../lib/toast";
import { Shield } from "lucide-react";

export default function AdminLogin() {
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
      toast("Welcome, Admin!");
      navigate("/admin");
    } catch (err: any) {
      toast(err.message, "error");
    } finally { setLoading(false); }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-violet-600 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <Shield size={24} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">Admin Portal</h1>
          <p className="text-slate-400 mt-1">Luxe Market Control Center</p>
        </div>
        <div className="bg-slate-800 border border-slate-700 rounded-2xl p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-slate-300">Admin Email</label>
              <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required placeholder="admin@luxemarket.com" className="w-full mt-1 px-3 py-2.5 bg-slate-700 border border-slate-600 text-white placeholder-slate-500 rounded-lg focus:outline-none focus:border-violet-500 transition" />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-300">Password</label>
              <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" required className="w-full mt-1 px-3 py-2.5 bg-slate-700 border border-slate-600 text-white placeholder-slate-500 rounded-lg focus:outline-none focus:border-violet-500 transition" />
            </div>
            <button type="submit" disabled={loading} className="w-full bg-violet-600 hover:bg-violet-700 text-white font-semibold py-3 rounded-lg transition disabled:opacity-50">
              {loading ? "Authenticating..." : "Sign In"}
            </button>
          </form>
          <p className="mt-4 text-center text-xs text-slate-500">Demo: admin@luxemarket.com / admin123</p>
        </div>
      </div>
    </div>
  );
}
