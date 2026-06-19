import { useState, useRef, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { ShoppingCart, Search, Sun, Moon, Menu, X, User, Heart, Package, LogOut, ChevronDown } from "lucide-react";
import { useAuth } from "../../lib/auth";
import { useTheme } from "../../lib/theme";
import { useQuery } from "@tanstack/react-query";
import { api } from "../../lib/api";

// ── Mega menu data per category ─────────────────────────────────────────────
const MEGA: Record<string, { label: string; img: string }[]> = {
  shoes: [
    { label: "Nike Air Max",      img: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300" },
    { label: "Adidas Ultraboost", img: "https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=300" },
    { label: "Puma RS-X",         img: "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=300" },
    { label: "Converse Classic",  img: "https://images.unsplash.com/photo-1463100099107-aa0980c362e6?w=300" },
    { label: "Vans Old Skool",    img: "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=300" },
    { label: "New Balance 574",   img: "https://images.unsplash.com/photo-1539185441755-769473a23570?w=300" },
    { label: "Reebok Classic",    img: "https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=300" },
    { label: "Under Armour",      img: "https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=300" },
  ],
  bags: [
    { label: "Tote Bags",      img: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=300" },
    { label: "Backpacks",      img: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=300" },
    { label: "Clutches",       img: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=300" },
    { label: "Sling Bags",     img: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=300" },
    { label: "Duffel Bags",    img: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=300" },
    { label: "Laptop Bags",    img: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=300" },
    { label: "Travel Bags",    img: "https://images.unsplash.com/photo-1581605405669-fcdf81165afa?w=300" },
    { label: "Designer Bags",  img: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=300" },
  ],
  clothing: [
    { label: "T-Shirts",       img: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=300" },
    { label: "Dresses",        img: "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=300" },
    { label: "Jeans",          img: "https://images.unsplash.com/photo-1542272604-787c3835535d?w=300" },
    { label: "Jackets",        img: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=300" },
    { label: "Hoodies",        img: "https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=300" },
    { label: "Skirts",         img: "https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?w=300" },
    { label: "Formal Shirts",  img: "https://images.unsplash.com/photo-1602810316693-3667c854239a?w=300" },
    { label: "Activewear",     img: "https://images.unsplash.com/photo-1506629082955-511b1aa562c8?w=300" },
  ],
  "home-living": [
    { label: "Living Room",  img: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=300" },
    { label: "Bedroom",      img: "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?w=300" },
    { label: "Kitchen",      img: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=300" },
    { label: "Bathroom",     img: "https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=300" },
    { label: "Dining",       img: "https://images.unsplash.com/photo-1617806118233-18e1de247200?w=300" },
    { label: "Home Office",  img: "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=300" },
    { label: "Outdoor",      img: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=300" },
    { label: "Lighting",     img: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=300" },
  ],
  electronics: [
    { label: "Smartphones",   img: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=300" },
    { label: "Laptops",       img: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=300" },
    { label: "Headphones",    img: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300" },
    { label: "Cameras",       img: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=300" },
    { label: "Tablets",       img: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=300" },
    { label: "Smartwatches",  img: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=300" },
    { label: "Speakers",      img: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=300" },
    { label: "Accessories",   img: "https://images.unsplash.com/photo-1583394838336-acd977736f90?w=300" },
  ],
  fashion: [
    { label: "Necklaces",     img: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=300" },
    { label: "Earrings",      img: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=300" },
    { label: "Bracelets",     img: "https://images.unsplash.com/photo-1573408301185-9519f94815b1?w=300" },
    { label: "Sunglasses",    img: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=300" },
    { label: "Watches",       img: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=300" },
    { label: "Scarves",       img: "https://images.unsplash.com/photo-1506630448388-4e683c67ddb0?w=300" },
    { label: "Belts",         img: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=300" },
    { label: "Hats & Caps",   img: "https://images.unsplash.com/photo-1521369909029-2afed882baee?w=300" },
  ],
};

const NAV_CATS = [
  { label: "Shoes",        slug: "shoes" },
  { label: "Bags",         slug: "bags" },
  { label: "Clothing",     slug: "clothing" },
  { label: "Home & Living", slug: "home-living" },
  { label: "Electronics",  slug: "electronics" },
  { label: "Fashion",      slug: "fashion" },
];

export default function Header() {
  const { user, logout } = useAuth();
  const { dark, toggle } = useTheme();
  const [location, navigate] = useLocation();
  const [search, setSearch] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const megaTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { data: cart = [] } = useQuery({ queryKey: ["cart"], queryFn: () => api.get("/cart"), enabled: !!user });
  const cartCount = cart.reduce((s: number, i: any) => s + i.quantity, 0);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) setUserMenuOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  function openMenu(slug: string) {
    if (megaTimer.current) clearTimeout(megaTimer.current);
    setActiveMenu(slug);
  }

  function closeMenu() {
    megaTimer.current = setTimeout(() => setActiveMenu(null), 150);
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (search.trim()) { navigate(`/products?search=${encodeURIComponent(search)}`); setSearch(""); }
  }

  return (
    <header className="sticky top-0 z-40 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 shadow-sm">
      {/* Top bar */}
      <div className="bg-violet-700 text-white text-xs text-center py-1.5 hidden md:block">
        🎉 Free shipping on orders above ₹999 | Use code LUXE10 for 10% off
      </div>

      {/* Main header */}
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center gap-5">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3 shrink-0">
          <div className="w-11 h-11 bg-violet-600 rounded-xl flex items-center justify-center shadow">
            <span className="text-white font-black text-lg">L</span>
          </div>
          <span className="font-black text-3xl text-violet-700 dark:text-violet-400 hidden sm:block tracking-tight">Luxe Market</span>
        </Link>

        {/* Search */}
        <form onSubmit={handleSearch} className="flex-1 max-w-xl">
          <div className="relative">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products, brands..."
              className="input pr-10 py-3 text-base"
              aria-label="Search products"
            />
            <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-violet-600">
              <Search size={18} />
            </button>
          </div>
        </form>

        {/* Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button onClick={toggle} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors" aria-label="Toggle theme">
            {dark ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          <Link href="/cart" className="relative p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors" aria-label="Cart">
            <ShoppingCart size={20} />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-violet-600 text-white text-xs rounded-full flex items-center justify-center font-bold">{cartCount}</span>
            )}
          </Link>

          {user ? (
            <div className="relative" ref={userMenuRef}>
              <button onClick={() => setUserMenuOpen(!userMenuOpen)} className="flex items-center gap-2 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                <div className="w-7 h-7 rounded-full bg-violet-100 dark:bg-violet-900 flex items-center justify-center">
                  <span className="text-violet-700 dark:text-violet-300 font-bold text-xs">{user.name[0].toUpperCase()}</span>
                </div>
                <span className="text-sm font-medium hidden md:block">{user.name.split(" ")[0]}</span>
                <ChevronDown size={14} className="hidden md:block" />
              </button>
              {userMenuOpen && (
                <div className="absolute right-0 top-full mt-1 w-52 card shadow-xl border z-50 py-1 animate-fade-in">
                  <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-700">
                    <p className="font-medium text-sm">{user.name}</p>
                    <p className="text-xs text-slate-500">{user.email}</p>
                  </div>
                  <Link href="/account" className="flex items-center gap-2 px-4 py-2 hover:bg-slate-50 dark:hover:bg-slate-700 text-sm" onClick={() => setUserMenuOpen(false)}>
                    <User size={14} /> My Account
                  </Link>
                  <Link href="/account/orders" className="flex items-center gap-2 px-4 py-2 hover:bg-slate-50 dark:hover:bg-slate-700 text-sm" onClick={() => setUserMenuOpen(false)}>
                    <Package size={14} /> My Orders
                  </Link>
                  <Link href="/account/wishlist" className="flex items-center gap-2 px-4 py-2 hover:bg-slate-50 dark:hover:bg-slate-700 text-sm" onClick={() => setUserMenuOpen(false)}>
                    <Heart size={14} /> Wishlist
                  </Link>
                  {user.role === "retailer" && (
                    <Link href="/retailer/dashboard" className="flex items-center gap-2 px-4 py-2 hover:bg-slate-50 dark:hover:bg-slate-700 text-sm text-violet-600" onClick={() => setUserMenuOpen(false)}>
                      <Package size={14} /> Seller Dashboard
                    </Link>
                  )}
                  {user.role === "admin" && (
                    <Link href="/admin" className="flex items-center gap-2 px-4 py-2 hover:bg-slate-50 dark:hover:bg-slate-700 text-sm text-violet-600" onClick={() => setUserMenuOpen(false)}>
                      <User size={14} /> Admin Panel
                    </Link>
                  )}
                  <button onClick={() => { logout(); setUserMenuOpen(false); }} className="flex items-center gap-2 px-4 py-2 hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500 text-sm w-full">
                    <LogOut size={14} /> Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link href="/login" className="btn-primary text-sm py-2 px-4 hidden sm:block">Login</Link>
          )}

          <button className="md:hidden p-2" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle menu">
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* ── Category Nav with Mega Dropdown ── */}
      <nav className="hidden md:block border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 relative">
        <div className="max-w-7xl mx-auto px-4 flex gap-0.5">
          {NAV_CATS.map((cat) => (
            <div
              key={cat.slug}
              className="relative"
              onMouseEnter={() => openMenu(cat.slug)}
              onMouseLeave={closeMenu}
            >
              <Link
                href={`/products?category=${cat.slug}`}
                className={`flex items-center gap-1 px-5 py-3.5 text-base font-semibold transition-colors whitespace-nowrap rounded-b-lg ${
                  activeMenu === cat.slug
                    ? "text-violet-700 bg-violet-50 dark:bg-violet-950 dark:text-violet-400"
                    : "text-slate-700 dark:text-slate-200 hover:text-violet-700 hover:bg-violet-50 dark:hover:bg-violet-950 dark:hover:text-violet-400"
                }`}
              >
                {cat.label}
                <ChevronDown size={14} className={`transition-transform ${activeMenu === cat.slug ? "rotate-180" : ""}`} />
              </Link>

              {/* Mega dropdown */}
              {activeMenu === cat.slug && (
                <div
                  className="absolute top-full left-0 z-50 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl p-4 animate-fade-in"
                  style={{ width: 520 }}
                  onMouseEnter={() => openMenu(cat.slug)}
                  onMouseLeave={closeMenu}
                >
                  <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100 dark:border-slate-700">
                    <p className="font-bold text-sm text-slate-800 dark:text-white">{cat.label}</p>
                    <Link
                      href={`/products?category=${cat.slug}`}
                      className="text-xs text-violet-600 hover:text-violet-700 font-medium"
                      onClick={() => setActiveMenu(null)}
                    >
                      View all →
                    </Link>
                  </div>
                  <div className="grid grid-cols-4 gap-3">
                    {(MEGA[cat.slug] || []).map((item) => (
                      <Link
                        key={item.label}
                        href={`/products?category=${cat.slug}`}
                        className="group flex flex-col items-center gap-1.5 p-2 rounded-xl hover:bg-violet-50 dark:hover:bg-violet-950 transition-colors"
                        onClick={() => setActiveMenu(null)}
                      >
                        <div className="w-full h-20 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800">
                          <img
                            src={item.img}
                            alt={item.label}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                            onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1560343090-f0409e92791a?w=200"; }}
                          />
                        </div>
                        <span className="text-[11px] font-semibold text-center text-slate-700 dark:text-slate-200 leading-tight">{item.label}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}

          <Link href="/products?sort=price-asc" className="px-5 py-3.5 text-base font-semibold text-red-500 hover:bg-red-50 dark:hover:bg-red-950 rounded-b-lg transition-colors">
            🔥 Today's Deals
          </Link>
        </div>
      </nav>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 animate-slide-in">
          <div className="p-4 space-y-2">
            {NAV_CATS.map((cat) => (
              <Link key={cat.slug} href={`/products?category=${cat.slug}`}
                className="block py-2 px-3 rounded-lg hover:bg-violet-50 dark:hover:bg-violet-950 text-sm font-medium"
                onClick={() => setMobileOpen(false)}>
                {cat.label}
              </Link>
            ))}
            {!user && (
              <div className="flex gap-2 pt-2 border-t border-slate-200 dark:border-slate-700">
                <Link href="/login" className="btn-primary flex-1 text-center text-sm" onClick={() => setMobileOpen(false)}>Login</Link>
                <Link href="/register" className="btn-outline flex-1 text-center text-sm" onClick={() => setMobileOpen(false)}>Register</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
