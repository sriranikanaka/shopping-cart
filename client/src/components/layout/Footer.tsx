import { Link } from "wouter";
import { Facebook, Twitter, Instagram, Youtube, Mail, Phone, MapPin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 mt-16">
      <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {/* Brand */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold">L</span>
            </div>
            <span className="text-white font-bold text-lg">Luxe Market</span>
          </div>
          <p className="text-sm text-slate-400 mb-4">India's premium multi-vendor marketplace. Shop from thousands of trusted sellers.</p>
          <div className="flex gap-3">
            {[Facebook, Twitter, Instagram, Youtube].map((Icon, i) => (
              <a key={i} href="#" className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center hover:bg-violet-600 transition-colors" aria-label="Social link">
                <Icon size={14} />
              </a>
            ))}
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="text-white font-semibold mb-4">Shop</h4>
          <ul className="space-y-2 text-sm">
            {["Shoes", "Bags", "Clothing", "Electronics", "Home & Living", "Fashion"].map((c) => (
              <li key={c}><Link href={`/products?category=${c.toLowerCase().replace(/ & /g, "-").replace(/ /g, "-")}`} className="hover:text-violet-400 transition-colors">{c}</Link></li>
            ))}
          </ul>
        </div>

        {/* Account */}
        <div>
          <h4 className="text-white font-semibold mb-4">Account</h4>
          <ul className="space-y-2 text-sm">
            <li><Link href="/account" className="hover:text-violet-400">My Account</Link></li>
            <li><Link href="/account/orders" className="hover:text-violet-400">Order History</Link></li>
            <li><Link href="/account/wishlist" className="hover:text-violet-400">Wishlist</Link></li>
            <li><Link href="/retailer/register" className="hover:text-violet-400">Sell on Luxe Market</Link></li>
            <li><Link href="/retailer/login" className="hover:text-violet-400">Retailer Login</Link></li>
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h4 className="text-white font-semibold mb-4">Contact</h4>
          <ul className="space-y-3 text-sm">
            <li className="flex items-center gap-2"><Mail size={14} className="text-violet-400 shrink-0" /> support@luxemarket.com</li>
            <li className="flex items-center gap-2"><Phone size={14} className="text-violet-400 shrink-0" /> 1800-LUXE-123</li>
            <li className="flex items-center gap-2"><MapPin size={14} className="text-violet-400 shrink-0" /> Mumbai, India</li>
          </ul>
          <div className="mt-4">
            <p className="text-xs text-slate-500 mb-2">Subscribe to newsletter</p>
            <div className="flex gap-2">
              <input type="email" placeholder="Your email" className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-violet-500" />
              <button className="bg-violet-600 hover:bg-violet-700 text-white px-3 py-2 rounded-lg transition-colors text-sm">Go</button>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col md:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <p>© 2024 Luxe Market. All rights reserved.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-slate-300">Privacy Policy</a>
            <a href="#" className="hover:text-slate-300">Terms of Service</a>
            <a href="#" className="hover:text-slate-300">Cookie Policy</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
