import { useState, useEffect } from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";
import { ProductCard } from "../components/ui/ProductCard";
import { SkeletonGrid } from "../components/ui/Skeleton";
import { ChevronLeft, ChevronRight, ArrowRight, Zap, TrendingUp, Star } from "lucide-react";

const SLIDES = [
  { title: "New Season Arrivals", sub: "Discover the latest fashion & trends", cta: "Shop Now", link: "/products?category=clothing", bg: "from-violet-600 to-indigo-700", img: "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=800" },
  { title: "Flash Sale — Up to 60% Off", sub: "Limited time deals on top brands", cta: "Grab Deals", link: "/products?sort=price-asc", bg: "from-rose-500 to-pink-600", img: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800" },
  { title: "Premium Electronics", sub: "The best gadgets at unbeatable prices", cta: "Explore", link: "/products?category=electronics", bg: "from-blue-600 to-cyan-600", img: "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=800" },
];

const CATEGORIES = [
  { name: "Shoes", slug: "shoes", icon: "👟", img: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400" },
  { name: "Bags", slug: "bags", icon: "👜", img: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400" },
  { name: "Clothing", slug: "clothing", icon: "👕", img: "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=400" },
  { name: "Home & Living", slug: "home-living", icon: "🏠", img: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400" },
  { name: "Electronics", slug: "electronics", icon: "💻", img: "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400" },
  { name: "Fashion", slug: "fashion", icon: "💍", img: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=400" },
];

// Curated shoe images (Sundeep Kakar Shoes Dataset reference)
const SHOE_IMAGES = [
  { label: "Nike Air Max",    img: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400" },
  { label: "Adidas Ultraboost", img: "https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=400" },
  { label: "Puma RS-X",       img: "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=400" },
  { label: "Converse Classic", img: "https://images.unsplash.com/photo-1463100099107-aa0980c362e6?w=400" },
  { label: "Vans Old Skool",  img: "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=400" },
  { label: "New Balance 574", img: "https://images.unsplash.com/photo-1539185441755-769473a23570?w=400" },
  { label: "Reebok Classic",  img: "https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=400" },
  { label: "Under Armour",    img: "https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=400" },
];

// Clothing showcase — Kaggle: agrigorev/clothing-dataset-full
// Types: T-Shirts, Dresses, Jeans, Jackets, Hoodies, Skirts, Shirts, Activewear
const CLOTHING = [
  {
    type: "T-Shirts",
    icon: "👕",
    color: "from-rose-400 to-pink-500",
    img: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400",
    brands: ["H&M", "Zara", "Uniqlo"],
    priceFrom: "₹299",
  },
  {
    type: "Dresses",
    icon: "👗",
    color: "from-fuchsia-400 to-purple-500",
    img: "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=400",
    brands: ["Zara", "Mango", "AND"],
    priceFrom: "₹699",
  },
  {
    type: "Jeans",
    icon: "👖",
    color: "from-blue-400 to-indigo-500",
    img: "https://images.unsplash.com/photo-1542272604-787c3835535d?w=400",
    brands: ["Levis", "Pepe", "Wrangler"],
    priceFrom: "₹899",
  },
  {
    type: "Jackets",
    icon: "🧥",
    color: "from-slate-500 to-slate-700",
    img: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400",
    brands: ["Columbia", "Puma", "Adidas"],
    priceFrom: "₹1,299",
  },
  {
    type: "Hoodies",
    icon: "🤖",
    color: "from-violet-400 to-indigo-500",
    img: "https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=400",
    brands: ["Nike", "Champion", "H&M"],
    priceFrom: "₹799",
  },
  {
    type: "Skirts",
    icon: "🥰",
    color: "from-pink-400 to-rose-400",
    img: "https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?w=400",
    brands: ["Zara", "Biba", "Aurelia"],
    priceFrom: "₹499",
  },
  {
    type: "Formal Shirts",
    icon: "👔",
    color: "from-cyan-400 to-blue-500",
    img: "https://images.unsplash.com/photo-1602810316693-3667c854239a?w=400",
    brands: ["Allen Solly", "Van Heusen", "Arrow"],
    priceFrom: "₹599",
  },
  {
    type: "Activewear",
    icon: "🏋️",
    color: "from-green-400 to-teal-500",
    img: "https://images.unsplash.com/photo-1506629082955-511b1aa562c8?w=400",
    brands: ["Nike", "Adidas", "Under Armour"],
    priceFrom: "₹649",
  },
];

// Home & Living showcase — Kaggle: luznoc/synthetic-dataset-for-home-interior
// Rooms: Living Room, Bedroom, Kitchen, Bathroom, Dining, Office, Outdoor, Lighting
const HOME_LIVING = [
  {
    room: "Living Room",
    icon: "🛌",
    color: "from-amber-400 to-orange-400",
    img: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400",
    items: ["Sofas", "Coffee Tables", "Rugs"],
    priceFrom: "₹999",
  },
  {
    room: "Bedroom",
    icon: "🛌",
    color: "from-violet-400 to-purple-500",
    img: "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?w=400",
    items: ["Beds", "Pillows", "Curtains"],
    priceFrom: "₹499",
  },
  {
    room: "Kitchen",
    icon: "🍳",
    color: "from-red-400 to-rose-500",
    img: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400",
    items: ["Organisers", "Cookware", "Jars"],
    priceFrom: "₹199",
  },
  {
    room: "Bathroom",
    icon: "🚿",
    color: "from-teal-400 to-cyan-500",
    img: "https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=400",
    items: ["Towels", "Dispensers", "Mats"],
    priceFrom: "₹299",
  },
  {
    room: "Dining",
    icon: "🍽️",
    color: "from-yellow-400 to-amber-500",
    img: "https://images.unsplash.com/photo-1617806118233-18e1de247200?w=400",
    items: ["Tables", "Dinnerware", "Placemats"],
    priceFrom: "₹399",
  },
  {
    room: "Home Office",
    icon: "💼",
    color: "from-blue-400 to-indigo-500",
    img: "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=400",
    items: ["Desks", "Chairs", "Organisers"],
    priceFrom: "₹799",
  },
  {
    room: "Outdoor",
    icon: "🌿",
    color: "from-green-400 to-emerald-500",
    img: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=400",
    items: ["Planters", "Garden Tools", "Lights"],
    priceFrom: "₹249",
  },
  {
    room: "Lighting",
    icon: "💡",
    color: "from-yellow-300 to-orange-400",
    img: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400",
    items: ["Floor Lamps", "LED Strips", "Fairy Lights"],
    priceFrom: "₹349",
  },
];

// Electronics showcase — sourced from Kaggle: elvinrustam/electronics-dataset
// Categories: Smartphones, Laptops, Headphones, Cameras, Tablets, Smartwatches, Speakers, Accessories
const ELECTRONICS = [
  {
    category: "Smartphones",
    icon: "📱",
    color: "from-blue-500 to-cyan-500",
    img: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400",
    brands: ["Samsung", "Apple", "OnePlus", "Xiaomi"],
    priceFrom: "₹8,999",
  },
  {
    category: "Laptops",
    icon: "💻",
    color: "from-violet-500 to-purple-600",
    img: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400",
    brands: ["Dell", "HP", "Lenovo", "Apple"],
    priceFrom: "₹29,999",
  },
  {
    category: "Headphones",
    icon: "🎧",
    color: "from-pink-500 to-rose-500",
    img: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400",
    brands: ["Sony", "Bose", "JBL", "Boat"],
    priceFrom: "₹799",
  },
  {
    category: "Cameras",
    icon: "📸",
    color: "from-amber-500 to-orange-500",
    img: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400",
    brands: ["Canon", "Nikon", "Sony", "Fujifilm"],
    priceFrom: "₹14,999",
  },
  {
    category: "Tablets",
    icon: "📐",
    color: "from-teal-500 to-green-500",
    img: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400",
    brands: ["Apple", "Samsung", "Lenovo", "Realme"],
    priceFrom: "₹12,999",
  },
  {
    category: "Smartwatches",
    icon: "⌚",
    color: "from-indigo-500 to-blue-600",
    img: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=400",
    brands: ["Apple", "Samsung", "Garmin", "Noise"],
    priceFrom: "₹1,999",
  },
  {
    category: "Speakers",
    icon: "🔊",
    color: "from-red-500 to-pink-500",
    img: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400",
    brands: ["JBL", "Sony", "Bose", "Marshall"],
    priceFrom: "₹999",
  },
  {
    category: "Accessories",
    icon: "🔌",
    color: "from-slate-500 to-slate-700",
    img: "https://images.unsplash.com/photo-1583394838336-acd977736f90?w=400",
    brands: ["Anker", "Belkin", "Ugreen", "Baseus"],
    priceFrom: "₹199",
  },
];

export default function Home() {
  const [slide, setSlide] = useState(0);
  useEffect(() => { const t = setInterval(() => setSlide((s) => (s + 1) % SLIDES.length), 5000); return () => clearInterval(t); }, []);

  const { data: featured, isLoading: fl } = useQuery({ queryKey: ["featured"], queryFn: () => api.get("/products/featured") });
  const { data: topRated, isLoading: tl } = useQuery({ queryKey: ["top-rated"], queryFn: () => api.get("/products/top-rated") });
  const { data: deals, isLoading: dl } = useQuery({ queryKey: ["deals"], queryFn: () => api.get("/products/deals") });

  const s = SLIDES[slide];

  return (
    <div>
      {/* Hero Banner */}
      <div className={`relative bg-gradient-to-r ${s.bg} overflow-hidden`} style={{ minHeight: 420 }}>
        <div className="absolute inset-0 opacity-20">
          <img src={s.img} alt="" className="w-full h-full object-cover" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 py-20 md:py-28 flex items-center">
          <div className="text-white max-w-lg">
            <h1 className="text-4xl md:text-5xl font-extrabold mb-3 leading-tight">{s.title}</h1>
            <p className="text-lg opacity-90 mb-6">{s.sub}</p>
            <Link href={s.link} className="btn-secondary text-base px-8 py-3 inline-block shadow-lg">{s.cta}</Link>
          </div>
        </div>
        {/* Slide dots */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
          {SLIDES.map((_, i) => (
            <button key={i} onClick={() => setSlide(i)}
              className={`w-2 h-2 rounded-full transition-all ${i === slide ? "w-6 bg-white" : "bg-white/50"}`}
              aria-label={`Slide ${i + 1}`} />
          ))}
        </div>
        {/* Arrows */}
        <button onClick={() => setSlide((slide - 1 + SLIDES.length) % SLIDES.length)} className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/20 rounded-full flex items-center justify-center text-white hover:bg-white/40 transition" aria-label="Previous slide"><ChevronLeft size={20} /></button>
        <button onClick={() => setSlide((slide + 1) % SLIDES.length)} className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/20 rounded-full flex items-center justify-center text-white hover:bg-white/40 transition" aria-label="Next slide"><ChevronRight size={20} /></button>
      </div>

      <div className="max-w-7xl mx-auto px-4">
        {/* Categories */}
        <section className="py-10">
          <div className="flex items-center justify-between mb-6">
            <h2 className="section-title">Shop by Category</h2>
            <Link href="/products" className="text-violet-600 hover:text-violet-700 text-sm font-medium flex items-center gap-1">View all <ArrowRight size={14} /></Link>
          </div>
          <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
            {CATEGORIES.map((cat) => (
              <Link key={cat.slug} href={`/products?category=${cat.slug}`}
                className="group flex flex-col items-center p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 hover:bg-violet-50 dark:hover:bg-violet-950 transition-colors cursor-pointer">
                <div className="w-16 h-16 rounded-full overflow-hidden mb-2 ring-2 ring-transparent group-hover:ring-violet-400 transition">
                  <img src={cat.img} alt={cat.name} className="w-full h-full object-cover" />
                </div>
                <span className="text-xs font-medium text-center text-slate-700 dark:text-slate-200">{cat.name}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* ── Shoes Showcase ── */}
        <section className="py-8 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between mb-6">
            <h2 className="section-title flex items-center gap-2">
              👟 Shoes Collection
            </h2>
            <Link href="/products?category=shoes" className="text-violet-600 text-sm font-medium flex items-center gap-1">View all <ArrowRight size={14} /></Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {SHOE_IMAGES.map((shoe) => (
              <Link
                key={shoe.label}
                href="/products?category=shoes"
                className="group flex flex-col items-center gap-2"
              >
                <div className="w-full aspect-square rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 ring-2 ring-transparent group-hover:ring-violet-400 transition">
                  <img
                    src={shoe.img}
                    alt={shoe.label}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                </div>
                <span className="text-xs font-semibold text-center text-slate-700 dark:text-slate-300 line-clamp-1">{shoe.label}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* ── Clothing Showcase (Kaggle: agrigorev/clothing-dataset-full) ── */}
        <section className="py-10 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between mb-6">
            <h2 className="section-title flex items-center gap-2">
              👗 Clothing Collection
            </h2>
            <Link href="/products?category=clothing" className="text-violet-600 text-sm font-medium flex items-center gap-1">View all <ArrowRight size={14} /></Link>
          </div>

          {/* Hero banner */}
          <div className="relative rounded-2xl overflow-hidden mb-6">
            <img
              src="https://images.unsplash.com/photo-1445205170230-053b83016050?w=1400"
              alt="Clothing Collection"
              className="w-full h-48 md:h-56 object-cover object-top"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-fuchsia-900/75 via-purple-800/50 to-transparent" />
            <div className="absolute inset-0 flex flex-col justify-center px-8">
              <p className="text-xs font-semibold uppercase tracking-widest text-fuchsia-200 mb-1">Kaggle: agrigorev/clothing-dataset-full</p>
              <h3 className="text-2xl md:text-3xl font-extrabold text-white mb-1">New Season Styles</h3>
              <p className="text-fuchsia-100 text-sm mb-4">T-Shirts • Dresses • Jeans • Jackets • Activewear &amp; more</p>
              <Link href="/products?category=clothing" className="inline-block bg-white text-fuchsia-700 font-bold px-6 py-2.5 rounded-xl hover:bg-fuchsia-50 transition w-fit shadow-lg text-sm">
                Shop Clothing →
              </Link>
            </div>
          </div>

          {/* 8 clothing type cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {CLOTHING.map((item) => (
              <Link
                key={item.type}
                href="/products?category=clothing"
                className="group flex flex-col rounded-2xl overflow-hidden bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 hover:shadow-lg hover:-translate-y-1 transition-all duration-200"
              >
                <div className="relative h-32 overflow-hidden">
                  <img
                    src={item.img}
                    alt={item.type}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=400"; }}
                  />
                  <div className={`absolute inset-0 bg-gradient-to-t ${item.color} opacity-40`} />
                  <span className="absolute top-2 left-2 text-xl drop-shadow">{item.icon}</span>
                </div>
                <div className="p-2.5">
                  <p className="font-bold text-xs text-slate-800 dark:text-white">{item.type}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">{item.brands.join(" · ")}</p>
                  <p className="text-[11px] font-semibold text-fuchsia-600 mt-1">From {item.priceFrom}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* ── Electronics Showcase (Kaggle: elvinrustam/electronics-dataset) ── */}
        <section className="py-10 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between mb-6">
            <h2 className="section-title flex items-center gap-2">
              💻 Electronics Store
            </h2>
            <Link href="/products?category=electronics" className="text-violet-600 text-sm font-medium flex items-center gap-1">View all <ArrowRight size={14} /></Link>
          </div>

          {/* Big banner strip */}
          <div className="bg-gradient-to-r from-blue-600 via-violet-600 to-cyan-500 rounded-2xl p-6 md:p-8 mb-6 flex flex-col md:flex-row items-center justify-between gap-4 overflow-hidden relative">
            <div className="absolute inset-0 opacity-10">
              <img src="https://images.unsplash.com/photo-1498049794561-7780e7231661?w=1200" alt="" className="w-full h-full object-cover" />
            </div>
            <div className="relative text-white">
              <p className="text-xs font-semibold uppercase tracking-widest text-blue-200 mb-1">Kaggle Dataset: elvinrustam/electronics-dataset</p>
              <h3 className="text-2xl md:text-3xl font-extrabold mb-1">Top Electronics Deals</h3>
              <p className="text-blue-100 text-sm">Smartphones • Laptops • Headphones • Cameras & more</p>
            </div>
            <Link href="/products?category=electronics" className="relative bg-white text-blue-700 font-bold px-7 py-3 rounded-xl hover:bg-blue-50 transition shrink-0 shadow-lg">
              Shop Electronics →
            </Link>
          </div>

          {/* 8 sub-category cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {ELECTRONICS.map((item) => (
              <Link
                key={item.category}
                href="/products?category=electronics"
                className="group flex flex-col rounded-2xl overflow-hidden bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 hover:shadow-lg hover:-translate-y-1 transition-all duration-200"
              >
                {/* Image */}
                <div className="relative h-28 overflow-hidden">
                  <img
                    src={item.img}
                    alt={item.category}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400"; }}
                  />
                  <div className={`absolute inset-0 bg-gradient-to-t ${item.color} opacity-50`} />
                  <span className="absolute top-2 left-2 text-xl">{item.icon}</span>
                </div>
                {/* Info */}
                <div className="p-2.5">
                  <p className="font-bold text-xs text-slate-800 dark:text-white">{item.category}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">{item.brands.join(" · ")}</p>
                  <p className="text-[11px] font-semibold text-violet-600 mt-1">From {item.priceFrom}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* ── Home & Living Showcase (Kaggle: luznoc/synthetic-dataset-for-home-interior) ── */}
        <section className="py-10 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between mb-6">
            <h2 className="section-title flex items-center gap-2">
              🏠 Home &amp; Living
            </h2>
            <Link href="/products?category=home-living" className="text-violet-600 text-sm font-medium flex items-center gap-1">View all <ArrowRight size={14} /></Link>
          </div>

          {/* Hero banner */}
          <div className="relative rounded-2xl overflow-hidden mb-6" style={{ minHeight: 200 }}>
            <img
              src="https://images.unsplash.com/photo-1484101403633-562f891dc89a?w=1400"
              alt="Home Interior"
              className="w-full h-48 md:h-56 object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-amber-900/70 via-amber-800/40 to-transparent" />
            <div className="absolute inset-0 flex flex-col justify-center px-8">
              <p className="text-xs font-semibold uppercase tracking-widest text-amber-200 mb-1">Kaggle: luznoc/synthetic-dataset-for-home-interior</p>
              <h3 className="text-2xl md:text-3xl font-extrabold text-white mb-1">Transform Your Space</h3>
              <p className="text-amber-100 text-sm mb-4">Living Room • Bedroom • Kitchen • Lighting &amp; more</p>
              <Link href="/products?category=home-living" className="inline-block bg-white text-amber-700 font-bold px-6 py-2.5 rounded-xl hover:bg-amber-50 transition w-fit shadow-lg text-sm">
                Shop Home &amp; Living →
              </Link>
            </div>
          </div>

          {/* 8 room category cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {HOME_LIVING.map((item) => (
              <Link
                key={item.room}
                href="/products?category=home-living"
                className="group flex flex-col rounded-2xl overflow-hidden bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 hover:shadow-lg hover:-translate-y-1 transition-all duration-200"
              >
                {/* Image */}
                <div className="relative h-28 overflow-hidden">
                  <img
                    src={item.img}
                    alt={item.room}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400"; }}
                  />
                  <div className={`absolute inset-0 bg-gradient-to-t ${item.color} opacity-40`} />
                  <span className="absolute top-2 left-2 text-xl drop-shadow">{item.icon}</span>
                </div>
                {/* Info */}
                <div className="p-2.5">
                  <p className="font-bold text-xs text-slate-800 dark:text-white">{item.room}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">{item.items.join(" · ")}</p>
                  <p className="text-[11px] font-semibold text-amber-600 mt-1">From {item.priceFrom}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Today's Deals */}
        <section className="py-8 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between mb-6">
            <h2 className="section-title flex items-center gap-2"><Zap className="text-amber-500" size={24} /> Today's Deals</h2>
            <Link href="/products?sort=price-asc" className="text-violet-600 text-sm font-medium flex items-center gap-1">See all <ArrowRight size={14} /></Link>
          </div>
          {dl ? <SkeletonGrid count={4} /> : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {deals?.slice(0, 8).map((p: any) => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </section>

        {/* Featured Products */}
        <section className="py-8 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between mb-6">
            <h2 className="section-title flex items-center gap-2"><TrendingUp className="text-violet-500" size={24} /> Featured Products</h2>
            <Link href="/products?sort=newest" className="text-violet-600 text-sm font-medium flex items-center gap-1">See all <ArrowRight size={14} /></Link>
          </div>
          {fl ? <SkeletonGrid count={8} /> : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {featured?.slice(0, 8).map((p: any) => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </section>

        {/* Banner CTA */}
        <section className="py-8">
          <div className="bg-gradient-to-r from-amber-400 to-orange-500 rounded-2xl p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h3 className="text-2xl md:text-3xl font-bold text-white mb-2">Become a Seller on Luxe Market</h3>
              <p className="text-white/90">Reach millions of customers. Zero listing fees. Easy setup.</p>
            </div>
            <Link href="/retailer/register" className="bg-white text-orange-600 font-bold px-8 py-3 rounded-xl hover:bg-orange-50 transition-colors shrink-0 shadow-lg">Start Selling</Link>
          </div>
        </section>

        {/* Top Rated */}
        <section className="py-8 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between mb-6">
            <h2 className="section-title flex items-center gap-2"><Star className="text-amber-500" size={24} /> Top Rated</h2>
            <Link href="/products?sort=rating" className="text-violet-600 text-sm font-medium flex items-center gap-1">See all <ArrowRight size={14} /></Link>
          </div>
          {tl ? <SkeletonGrid count={8} /> : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {topRated?.slice(0, 8).map((p: any) => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </section>

        {/* Newsletter */}
        <section className="py-10 mb-8">
          <div className="bg-slate-900 dark:bg-slate-800 rounded-2xl p-8 text-center">
            <h3 className="text-2xl font-bold text-white mb-2">Stay in the Loop</h3>
            <p className="text-slate-400 mb-6">Get exclusive deals, new arrivals & style tips in your inbox.</p>
            <form className="flex gap-2 max-w-md mx-auto" onSubmit={(e) => e.preventDefault()}>
              <input type="email" placeholder="Enter your email" className="flex-1 bg-slate-700 border border-slate-600 text-white placeholder-slate-400 px-4 py-3 rounded-xl focus:outline-none focus:border-violet-500" />
              <button type="submit" className="bg-violet-600 hover:bg-violet-700 text-white px-6 py-3 rounded-xl font-semibold transition-colors">Subscribe</button>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
}
