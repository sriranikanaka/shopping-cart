import { pool } from "./index";
import bcrypt from "bcryptjs";

const CATEGORY_IMAGES: Record<string, string> = {
  shoes:         "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400",
  bags:          "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400",
  clothing:      "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=400",
  "home-living": "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400",
  electronics:   "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400",
  fashion:       "https://images.unsplash.com/photo-1445205170230-053b83016050?w=400",
};

const TEMPLATES: Record<string, { names: string[]; brands: string[]; images: string[]; sizes?: string[]; colors?: string[] }> = {
  shoes: {
    names:  ["Running Pro","Classic Sneaker","Trail Blazer","Urban Walker","Sport Elite","Comfort Stride","Speed Runner","Daily Flex","Peak Performer","Night Jogger","Street Style","Mountain Trek","Cloud Walker","Power Step","Air Glide"],
    brands: ["Nike","Adidas","Puma","Reebok","New Balance","Skechers","ASICS","Under Armour","Vans","Converse"],
    images: ["https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500","https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=500","https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=500"],
    sizes:  ["6","7","8","9","10","11","12"],
    colors: ["Black","White","Red","Blue","Grey"],
  },
  bags: {
    names:  ["Luxe Tote","City Backpack","Weekend Duffel","Laptop Sling","Travel Carry","Office Brief","Fashion Clutch","Sport Pack","Mini Crossbody","Shopper Large","Leather Classic","Canvas Everyday","Designer Bucket","Gym Duffel","Camera Bag"],
    brands: ["Coach","Michael Kors","Fossil","Kate Spade","Samsonite","Wildcraft","American Tourister","Lavie","Baggit","Caprese"],
    images: ["https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=500","https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500","https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=500"],
    colors: ["Black","Brown","Tan","Navy","Red"],
  },
  clothing: {
    names: [
      "Classic White Tee", "Oversized Graphic Tee", "Polo Collar Shirt", "Striped Cotton Tee",
      "Floral Midi Dress", "Bodycon Party Dress", "Wrap Maxi Dress", "Sundress Sleeveless",
      "Slim Fit Jeans", "Ripped Skinny Jeans", "Wide Leg Denim", "High Waist Jeans",
      "Puffer Winter Jacket", "Denim Jacket Classic", "Leather Biker Jacket", "Windbreaker Jacket",
      "Pullover Hoodie", "Zip-Up Sweatshirt", "Oversized Hoodie", "Fleece Crewneck",
      "Pleated Mini Skirt", "A-Line Floral Skirt", "Pencil Skirt Office", "Wrap Midi Skirt",
      "Formal Oxford Shirt", "Linen Casual Shirt", "Checked Flannel Shirt", "Mandarin Collar Shirt",
      "Yoga Pants High Waist", "Sports Bra & Shorts Set",
    ],
    brands: ["H&M", "Zara", "Myntra", "Allen Solly", "Van Heusen", "Levis", "Biba", "W", "Aurelia", "AND", "Nike", "Adidas", "Uniqlo", "Mango"],
    images: [
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500",
      "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=500",
      "https://images.unsplash.com/photo-1542272604-787c3835535d?w=500",
      "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500",
      "https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=500",
      "https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?w=500",
      "https://images.unsplash.com/photo-1602810316693-3667c854239a?w=500",
      "https://images.unsplash.com/photo-1506629082955-511b1aa562c8?w=500",
      "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=500",
    ],
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    colors: ["White", "Black", "Navy", "Red", "Green", "Pink", "Beige", "Grey"],
  },
  "home-living": {
    names: [
      "Velvet 3-Seater Sofa", "Marble Coffee Table", "Shaggy Area Rug", "Linen Curtain Set",
      "Memory Foam Pillow", "Ceramic Dinner Set", "Bamboo Organiser Rack", "LED Floor Lamp",
      "Scented Soy Candle Set", "Macrame Wall Hanging", "Wooden Photo Frame Set", "Glass Vase Trio",
      "Fairy Light String 10m", "Velvet Ottoman Pouf", "Herb Planter Set", "Marble Serving Tray",
      "Cotton Bath Towel Pack", "Kitchen Jar Set", "Cane Storage Basket", "Desk Organiser Bamboo",
      "Garden Planter Ceramic", "Pendant Light Rattan", "Throw Blanket Chunky", "Wall Clock Minimalist",
      "Soap Dispenser Set", "Dining Chair Cushion", "Bedside Table Lamp", "Bathroom Mirror LED",
      "Kitchen Chopping Board", "Plant Stand Wooden",
    ],
    brands: ["IKEA", "Westside Home", "Home Centre", "FabIndia", "Good Earth", "Pure Home", "The Label Life", "Spaces", "Maspar", "Trident", "Nilkamal", "Pepperfry"],
    images: [
      "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=500",
      "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?w=500",
      "https://images.unsplash.com/photo-1484101403633-562f891dc89a?w=500",
      "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=500",
      "https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=500",
      "https://images.unsplash.com/photo-1617806118233-18e1de247200?w=500",
      "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=500",
      "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=500",
      "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=500",
    ],
    colors: ["Beige", "White", "Grey", "Natural", "Black", "Terracotta", "Sage Green"],
  },
  electronics: {
    names:  [
      "iPhone 15 Pro", "Samsung Galaxy S24", "OnePlus 12", "Pixel 8 Pro",
      "MacBook Air M3", "Dell XPS 15", "HP Pavilion 15", "Lenovo ThinkPad",
      "Sony WH-1000XM5", "Bose QuietComfort 45", "JBL Tune 760", "Boat Rockerz 550",
      "Canon EOS R50", "Nikon Z30", "Sony Alpha A6400", "GoPro Hero 12",
      "iPad Pro 12.9", "Samsung Tab S9", "Lenovo Tab P12", "Realme Pad X",
      "Apple Watch Series 9", "Samsung Galaxy Watch 6", "Garmin Forerunner", "Noise ColorFit Ultra",
      "JBL Flip 6", "Sony SRS-XB43", "Marshall Emberton", "Bose SoundLink",
      "Anker Power Bank", "Belkin USB-C Hub",
    ],
    brands: ["Apple", "Samsung", "Sony", "JBL", "Boat", "Noise", "OnePlus", "Realme", "Xiaomi", "Logitech", "Canon", "Nikon", "Dell", "HP", "Lenovo", "Anker"],
    images: [
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500",
      "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=500",
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500",
      "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=500",
      "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=500",
      "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=500",
      "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=500",
      "https://images.unsplash.com/photo-1583394838336-acd977736f90?w=500",
      "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=500",
    ],
    colors: ["Black", "White", "Silver", "Blue", "Midnight", "Starlight"],
  },
  fashion: {
    names:  ["Gold Chain Necklace","Stud Earrings Set","Silk Scarf","Leather Belt Premium","Sunglasses Retro","Stackable Rings","Charm Bracelet","Pearl Hairpins","Enamel Brooch","Tie Clip Set","Hat Wool Fedora","Scrunchie Pack","Socks Funky","Hair Clips Claw","Face Mask Silk"],
    brands: ["Tanishq","Malabar","Swarovski","Ray-Ban","Fossil","Accessorize","Aldo","Icing","Pipa Bella","Melorra"],
    images: ["https://images.unsplash.com/photo-1445205170230-053b83016050?w=500","https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=500","https://images.unsplash.com/photo-1506630448388-4e683c67ddb0?w=500"],
    colors: ["Gold","Silver","Rose Gold","Black","Multi"],
  },
};

const rand  = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const rPrice = (min: number, max: number) => (Math.floor(Math.random() * (max - min)) + min).toFixed(2);
const slugify = (s: string, n: number) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + n;

async function seed() {
  console.log("🌱 Seeding luxe_market (MySQL)...");
  const conn = await pool.getConnection();

  // Passwords
  const adminPw    = await bcrypt.hash("admin123", 10);
  const customerPw = await bcrypt.hash("password123", 10);
  const retailerPw = await bcrypt.hash("retailer123", 10);

  // Admin
  await conn.execute("INSERT IGNORE INTO users (name,email,password,role,phone) VALUES (?,?,?,?,?)",
    ["Super Admin","admin@luxemarket.com", adminPw,"admin","+91-9000000000"]);

  // Customer
  await conn.execute("INSERT IGNORE INTO users (name,email,password,role,phone) VALUES (?,?,?,?,?)",
    ["Priya Sharma","customer@luxemarket.com", customerPw,"customer","+91-9876543210"]);
  const [[cust]]: any = await conn.execute("SELECT id FROM users WHERE email=? LIMIT 1",["customer@luxemarket.com"]);
  await conn.execute("INSERT IGNORE INTO addresses (user_id,label,street,city,state,zip,is_default) VALUES (?,?,?,?,?,?,1)",
    [cust.id,"Home","42 MG Road Koramangala","Bangalore","Karnataka","560034"]);

  // Retailers
  const retailerDefs = [
    { name:"Ravi Kumar",  email:"ravi@store.com",  biz:"Fashion Hub",       gst:"29AABCU9603R1ZX" },
    { name:"Meera Patel", email:"meera@store.com", biz:"TechGadgets India",  gst:"27AABCU9603R1ZX" },
    { name:"Arjun Singh", email:"arjun@store.com", biz:"HomeDecor Plus",     gst:"07AABCU9603R1ZX" },
    { name:"Sneha Reddy", email:"sneha@store.com", biz:"Style Studio",       gst:"36AABCU9603R1ZX" },
    { name:"Kiran Nair",  email:"kiran@store.com", biz:"ElectroPro",         gst:"32AABCU9603R1ZX" },
  ];
  const retailerIds: number[] = [];
  for (const r of retailerDefs) {
    await conn.execute("INSERT IGNORE INTO users (name,email,password,role) VALUES (?,?,?,?)",
      [r.name, r.email, retailerPw,"retailer"]);
    const [[u]]: any = await conn.execute("SELECT id FROM users WHERE email=? LIMIT 1",[r.email]);
    await conn.execute("INSERT IGNORE INTO retailers (user_id,business_name,gst_number,business_address,bank_account,bank_ifsc,status) VALUES (?,?,?,?,?,?,?)",
      [u.id, r.biz, r.gst,"123 Business Park Mumbai","1234567890","HDFC0001234","approved"]);
    const [[ret]]: any = await conn.execute("SELECT id FROM retailers WHERE user_id=? LIMIT 1",[u.id]);
    retailerIds.push(ret.id);
  }

  // Categories
  const catDefs = [
    { name:"Shoes",        slug:"shoes",        icon:"👟", desc:"Footwear for every occasion" },
    { name:"Bags",         slug:"bags",         icon:"👜", desc:"Handbags, backpacks and more" },
    { name:"Clothing",     slug:"clothing",     icon:"👕", desc:"Apparel for all seasons" },
    { name:"Home & Living",slug:"home-living",  icon:"🏠", desc:"Decor and essentials for your home" },
    { name:"Electronics",  slug:"electronics",  icon:"💻", desc:"Gadgets and tech accessories" },
    { name:"Fashion",      slug:"fashion",      icon:"💍", desc:"Accessories and fashion items" },
  ];
  for (const c of catDefs) {
    await conn.execute("INSERT IGNORE INTO categories (name,slug,icon,image,description) VALUES (?,?,?,?,?)",
      [c.name, c.slug, c.icon, CATEGORY_IMAGES[c.slug], c.desc]);
  }
  const [catRows]: any = await conn.execute("SELECT id,slug FROM categories");
  const catMap: Record<string,number> = {};
  for (const c of catRows) catMap[c.slug] = c.id;

  // Products — 1259 total (210 each × 6, fashion gets 209)
  console.log("📦 Generating 1,259 products...");
  const PRICES: Record<string,[number,number]> = {
    shoes:[799,8999], bags:[499,12999], clothing:[299,4999],
    "home-living":[199,5999], electronics:[399,19999], fashion:[99,3999],
  };

  const slugSet = new Set<string>();
  let pid = 1, inserted = 0;

  for (const [slug, catId] of Object.entries(catMap)) {
    const tpl   = TEMPLATES[slug];
    if (!tpl) continue;
    const target = slug === "fashion" ? 209 : 210;
    const [min,max] = PRICES[slug];
    const batch: any[][] = [];

    while (batch.length < target) {
      const baseName = rand(tpl.names);
      const brand    = rand(tpl.brands);
      const s        = slugify(`${brand}-${baseName}`, pid++);
      if (slugSet.has(s)) continue;
      slugSet.add(s);

      const price  = rPrice(min, max);
      const cmpP   = (parseFloat(price) * (1.1 + Math.random() * 0.4)).toFixed(2);
      const imgs   = JSON.stringify([rand(tpl.images), rand(tpl.images), tpl.images[0]]);
      const vars   = JSON.stringify({ sizes: tpl.sizes || [], colors: tpl.colors || [] });
      const tags   = JSON.stringify([slug, brand.toLowerCase()]);
      const rating = (3.5 + Math.random() * 1.5).toFixed(2);
      const rCount = Math.floor(Math.random() * 500) + 1;
      const stock  = Math.floor(Math.random() * 200) + 5;
      const feat   = Math.random() > 0.85 ? 1 : 0;
      const rId    = retailerIds[Math.floor(Math.random() * retailerIds.length)];

      batch.push([rId, catId, `${brand} ${baseName}`, s,
        `Premium ${baseName} by ${brand}. Crafted for comfort and style.`,
        price, cmpP, imgs, vars, stock, brand, tags, rating, rCount, feat, 1]);
    }

    // Insert in chunks of 50
    const cols = "(retailer_id,category_id,name,slug,description,price,compare_price,images,variants,stock,brand,tags,avg_rating,review_count,is_featured,is_active)";
    for (let i = 0; i < batch.length; i += 50) {
      const chunk  = batch.slice(i, i + 50);
      const ph     = chunk.map(() => "(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)").join(",");
      await conn.execute(`INSERT IGNORE INTO products ${cols} VALUES ${ph}`, chunk.flat());
      inserted += chunk.length;
      process.stdout.write(`\r  ✔ ${inserted} products inserted`);
    }
  }

  conn.release();
  console.log(`\n\n✅ Seed complete!`);
  console.log("─────────────────────────────────────────────────");
  console.log("  Admin    → admin@luxemarket.com  / admin123");
  console.log("  Customer → customer@luxemarket.com / password123");
  console.log("  Retailer → ravi@store.com / retailer123");
  console.log("─────────────────────────────────────────────────");
  process.exit(0);
}

seed().catch(e => { console.error("\n❌ Seed error:", e.message); process.exit(1); });
