import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "../../lib/auth";
import { toast } from "../../lib/toast";
import { Store } from "lucide-react";

export default function RetailerRegister() {
  const [, navigate] = useLocation();
  const { register } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "", businessName: "", gstNumber: "", businessAddress: "", bankAccount: "", bankIfsc: "" });
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await register({ ...form, role: "retailer" });
      toast("Registration submitted! Awaiting admin approval.");
      navigate("/retailer/dashboard");
    } catch (err: any) {
      toast(err.message, "error");
    } finally { setLoading(false); }
  }

  const field = (key: keyof typeof form, label: string, type = "text", placeholder = "") => (
    <div>
      <label className="text-sm font-medium text-slate-700 dark:text-slate-300">{label}</label>
      <input value={form[key]} onChange={(e) => setForm(f => ({ ...f, [key]: e.target.value }))} type={type} placeholder={placeholder} className="input mt-1" required={["name", "email", "password", "businessName"].includes(key)} />
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 to-indigo-100 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-xl">
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-violet-600 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <Store size={24} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold">Register as Seller</h1>
          <p className="text-slate-500 mt-1">Start selling on Luxe Market today</p>
        </div>
        <div className="card p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <p className="text-sm font-semibold text-violet-600 uppercase tracking-wide">Personal Info</p>
            <div className="grid grid-cols-2 gap-4">
              {field("name", "Full Name", "text", "Your Name")}
              {field("phone", "Phone", "tel", "+91-XXXXXXXXXX")}
            </div>
            {field("email", "Email", "email", "store@example.com")}
            {field("password", "Password", "password", "Min 6 characters")}

            <p className="text-sm font-semibold text-violet-600 uppercase tracking-wide pt-2">Business Info</p>
            {field("businessName", "Business Name", "text", "Your Store Name")}
            <div className="grid grid-cols-2 gap-4">
              {field("gstNumber", "GST Number", "text", "29XXXXX")}
              {field("bankAccount", "Bank Account No.", "text", "XXXXXXXXXX")}
            </div>
            <div className="grid grid-cols-2 gap-4">
              {field("bankIfsc", "Bank IFSC", "text", "HDFC0001234")}
            </div>
            {field("businessAddress", "Business Address", "text", "123 Business Park, City")}

            <button type="submit" disabled={loading} className="btn-primary w-full py-3 mt-2">{loading ? "Submitting..." : "Register Store"}</button>
          </form>
          <p className="mt-4 text-center text-sm text-slate-500">
            Already registered? <Link href="/retailer/login" className="text-violet-600 font-medium">Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
