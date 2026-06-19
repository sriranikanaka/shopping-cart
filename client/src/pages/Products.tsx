import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearch } from "wouter";
import { api } from "../lib/api";
import { ProductCard } from "../components/ui/ProductCard";
import { SkeletonGrid } from "../components/ui/Skeleton";
import { SlidersHorizontal, X, ChevronLeft, ChevronRight } from "lucide-react";

const CATEGORIES = [
  { label: "All",          value: "" },
  { label: "Shoes",        value: "shoes" },
  { label: "Bags",         value: "bags" },
  { label: "Clothing",     value: "clothing" },
  { label: "Home & Living",value: "home-living" },
  { label: "Electronics",  value: "electronics" },
  { label: "Fashion",      value: "fashion" },
];

const CAT_BANNERS: Record<string, { img: string; gradient: string; tag: string }> = {
  shoes:         { img: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1400",    gradient: "from-slate-900/80 via-slate-800/50 to-transparent",    tag: "Kaggle: sunkakar/dataset-shoes-ai-generated" },
  bags:          { img: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=1400",    gradient: "from-amber-900/80 via-amber-800/50 to-transparent",    tag: "Premium Bags Collection" },
  clothing:      { img: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=1400",  gradient: "from-fuchsia-900/80 via-purple-800/50 to-transparent",  tag: "Kaggle: agrigorev/clothing-dataset-full" },
  "home-living": { img: "https://images.unsplash.com/photo-1484101403633-562f891dc89a?w=1400", gradient: "from-amber-900/80 via-orange-800/50 to-transparent",   tag: "Kaggle: luznoc/synthetic-dataset-for-home-interior" },
  electronics:   { img: "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=1400", gradient: "from-blue-900/80 via-violet-800/50 to-transparent",    tag: "Kaggle: elvinrustam/electronics-dataset" },
  fashion:       { img: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=1400", gradient: "from-rose-900/80 via-pink-800/50 to-transparent",      tag: "Accessories & Fashion" },
};

const CAT_IMAGES: Record<string, { label: string; img: string }[]> = {
  shoes: [
    { label: "Nike",         img: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=200" },
    { label: "Adidas",       img: "https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=200" },
    { label: "Puma",         img: "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=200" },
    { label: "Converse",     img: "https://images.unsplash.com/photo-1463100099107-aa0980c362e6?w=200" },
    { label: "Vans",         img: "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=200" },
    { label: "New Balance",  img: "https://images.unsplash.com/photo-1539185441755-769473a23570?w=200" },
    { label: "Reebok",       img: "https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=200" },
    { label: "Under Armour", img: "https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=200" },
  ],
  bags: [
    { label: "Tote",       img: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=200" },
    { label: "Backpack",   img: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=200" },
    { label: "Clutch",     img: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=200" },
    { label: "Sling",      img: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=200" },
    { label: "Duffel",     img: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=200" },
    { label: "Laptop Bag", img: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=200" },
    { label: "Travel",     img: "https://images.unsplash.com/photo-1581605405669-fcdf81165afa?w=200" },
    { label: "Designer",   img: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=200" },
  ],
  clothing: [
    { label: "T-Shirts",      img: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=200" },
    { label: "Dresses",       img: "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=200" },
    { label: "Jeans",         img: "https://images.unsplash.com/photo-1542272604-787c3835535d?w=200" },
    { label: "Jackets",       img: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=200" },
    { label: "Hoodies",       img: "https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=200" },
    { label: "Skirts",        img: "https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?w=200" },
    { label: "Formal Shirts", img: "https://images.unsplash.com/photo-1602810316693-3667c854239a?w=200" },
    { label: "Activewear",    img: "https://images.unsplash.com/photo-1506629082955-511b1aa562c8?w=200" },
  ],
  "home-living": [
    { label: "Living Room", img: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=200" },
    { label: "Bedroom",     img: "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?w=200" },
    { label: "Kitchen",     img: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=200" },
    { label: "Bathroom",    img: "https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=200" },
    { label: "Dining",      img: "https://images.unsplash.com/photo-1617806118233-18e1de247200?w=200" },
    { label: "Home Office", img: "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=200" },
    { label: "Outdoor",     img: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=200" },
    { label: "Lighting",    img: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=200" },
  ],
  electronics: [
    { label: "Smartphones",  img: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=200" },
    { label: "Laptops",      img: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=200" },
    { label: "Headphones",   img: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200" },
    { label: "Cameras",      img: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=200" },
    { label: "Tablets",      img: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=200" },
    { label: "Smartwatches", img: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=200" },
    { label: "Speakers",     img: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=200" },
    { label: "Accessories",  img: "https://images.unsplash.com/photo-1583394838336-acd977736f90?w=200" },
  ],
  fashion: [
    { label: "Necklaces",  img: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=200" },
    { label: "Earrings",   img: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=200" },
    { label: "Bracelets",  img: "https://images.unsplash.com/photo-1573408301185-9519f94815b1?w=200" },
    { label: "Sunglasses", img: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=200" },
    { label: "Watches",    img: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=200" },
    { label: "Scarves",    img: "https://images.unsplash.com/photo-1506630448388-4e683c67ddb0?w=200" },
    { label: "Belts",      img: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=200" },
    { label: "Hats",       img: "https://images.unsplash.com/photo-1521369909029-2afed882baee?w=200" },
  ],
};

export default function Products() {
  // ── Read URL params directly — single source of truth ──────────────────────
  const search = useSearch();
  const urlParams  = new URLSearchParams(search);
  const category   = urlParams.get("category") || "";
  const searchTerm = urlParams.get("search")   || "";
  const urlSort    = urlParams.get("sort")      || "newest";

  // Local UI state — only for things NOT in the URL
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort]         = useState(urlSort);
  const [page, setPage]         = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Reset local filters when URL changes (category/search switch)
  useEffect(() => {
    setSort(urlParams.get("sort") || "newest");
    setPage(1);
    setMinPrice("");
    setMaxPrice("");
  }, [search]);

  // ── Build API query — always from current URL + local UI state ─────────────
  const queryParams = new URLSearchParams({
    ...(category   && { category }),
    ...(searchTerm && { search: searchTerm }),
    ...(minPrice   && { minPrice }),
    ...(maxPrice   && { maxPrice }),
    sort,
    page:  page.toString(),
    limit: "24",
  }).toString();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey:    ["products", queryParams],
    queryFn:     () => api.get(`/products?${queryParams}`),
    staleTime:   0,
    retry:       3,
    retryDelay:  (n) => Math.min(1000 * 2 ** n, 5000),
  });

  const products   = data?.products || [];
  const totalPages = data?.pages    || 1;

  function clearFilters() {
    setMinPrice(""); setMaxPrice(""); setSort("newest"); setPage(1);
  }

  const catLabel = CATEGORIES.find(c => c.value === category)?.label || "All Products";
  const banner   = category ? CAT_BANNERS[category] : null;

  const FilterPanel = () => (
    <div className="space-y-6">
      <div>
        <h3 className="font-semibold text-slate-800 dark:text-white mb-3">Category</h3>
        <div className="space-y-1">
          {CATEGORIES.map((c) => (
            <a key={c.value}
              href={c.value ? `/products?category=${c.value}` : "/products"}
              className={`flex w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                category === c.value
                  ? "bg-violet-600 text-white"
                  : "hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300"
              }`}>
              {c.label}
            </a>
          ))}
        </div>
      </div>

      <div>
        <h3 className="font-semibold text-slate-800 dark:text-white mb-3">Price Range</h3>
        <div className="flex gap-2">
          <input value={minPrice} onChange={(e) => setMinPrice(e.target.value)} placeholder="Min ₹" className="input text-sm w-full" type="number" />
          <input value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} placeholder="Max ₹" className="input text-sm w-full" type="number" />
        </div>
        <button onClick={() => setPage(1)} className="mt-2 w-full btn-primary text-sm py-2">Apply</button>
      </div>

      <button onClick={clearFilters} className="w-full flex items-center justify-center gap-2 text-sm text-red-500 hover:text-red-700">
        <X size={14} /> Clear Filters
      </button>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">

      {/* ── Category Hero Banner ── */}
      {banner && (
        <div className="mb-6">
          <div className="relative rounded-2xl overflow-hidden mb-3">
            <img src={banner.img} alt={catLabel} className="w-full h-40 md:h-52 object-cover" />
            <div className={`absolute inset-0 bg-gradient-to-r ${banner.gradient}`} />
            <div className="absolute inset-0 flex flex-col justify-center px-8">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-white/60 mb-1">{banner.tag}</p>
              <h2 className="text-2xl md:text-3xl font-extrabold text-white">{catLabel}</h2>
              {data && <p className="text-white/80 text-sm mt-1">{data.total} products found</p>}
            </div>
          </div>

          {/* Sub-type image chips */}
          {CAT_IMAGES[category] && (
            <div className="grid grid-cols-4 md:grid-cols-8 gap-2">
              {CAT_IMAGES[category].map((item) => (
                <div key={item.label} className="group flex flex-col items-center gap-1">
                  <div className="w-full aspect-square rounded-xl overflow-hidden ring-2 ring-transparent group-hover:ring-violet-400 transition">
                    <img
                      src={item.img} alt={item.label}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-200"
                      onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1560343090-f0409e92791a?w=200"; }}
                    />
                  </div>
                  <span className="text-[10px] font-semibold text-center text-slate-600 dark:text-slate-400 leading-tight">{item.label}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Title bar */}
      <div className="flex items-center justify-between mb-6">
        <div>
          {searchTerm
            ? <h1 className="section-title">Results for "{searchTerm}"</h1>
            : !banner && <h1 className="section-title">All Products</h1>
          }
          {data && !banner && <p className="text-sm text-slate-500 mt-1">{data.total} products found</p>}
        </div>
        <div className="flex items-center gap-3">
          <select value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }} className="input text-sm py-2 w-44">
            <option value="newest">Newest First</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
          <button onClick={() => setFiltersOpen(!filtersOpen)} className="md:hidden btn-outline text-sm py-2 px-3 flex items-center gap-2">
            <SlidersHorizontal size={14} /> Filters
          </button>
        </div>
      </div>

      <div className="flex gap-6">
        {/* Desktop Sidebar */}
        <aside className="hidden md:block w-56 shrink-0">
          <div className="card p-4 sticky top-24">
            <FilterPanel />
          </div>
        </aside>

        {/* Mobile Filter Drawer */}
        {filtersOpen && (
          <div className="fixed inset-0 z-50 md:hidden">
            <div className="absolute inset-0 bg-black/40" onClick={() => setFiltersOpen(false)} />
            <div className="absolute left-0 top-0 h-full w-72 bg-white dark:bg-slate-900 p-4 overflow-y-auto animate-slide-in">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-lg">Filters</h2>
                <button onClick={() => setFiltersOpen(false)}><X size={20} /></button>
              </div>
              <FilterPanel />
            </div>
          </div>
        )}

        {/* Products Grid */}
        <div className="flex-1">
          {isLoading ? (
            <SkeletonGrid count={12} />
          ) : isError ? (
            <div className="text-center py-20 text-slate-400">
              <p className="text-5xl mb-4">⚠️</p>
              <p className="text-lg font-semibold text-slate-700 dark:text-slate-200">Could not load products</p>
              <p className="text-sm mt-1 mb-5">The server may still be starting. Please try again.</p>
              <button onClick={() => refetch()} className="btn-primary px-6 py-2">
                🔄 Retry
              </button>
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20 text-slate-400">
              <p className="text-4xl mb-3">🔍</p>
              <p className="text-lg font-medium">No products found</p>
              <p className="text-sm mt-1">Try a different category or clear filters</p>
              <button onClick={clearFilters} className="mt-4 btn-primary">Clear Filters</button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {products.map((p: any) => <ProductCard key={p.id} product={p} />)}
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-8">
                  <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="p-2 rounded-lg border hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 transition">
                    <ChevronLeft size={18} />
                  </button>
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    const p = Math.max(1, Math.min(page - 2, totalPages - 4)) + i;
                    return (
                      <button key={p} onClick={() => setPage(p)}
                        className={`w-9 h-9 rounded-lg border text-sm font-medium transition ${p === page ? "bg-violet-600 text-white border-violet-600" : "hover:bg-slate-50 dark:hover:bg-slate-800"}`}>
                        {p}
                      </button>
                    );
                  })}
                  <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="p-2 rounded-lg border hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 transition">
                    <ChevronRight size={18} />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
