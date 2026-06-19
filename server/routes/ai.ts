import { Router } from "express";

const router = Router();

// ── Smart local fallback responses when Azure is unavailable ─────────────────
function localFallback(message: string): string {
  const msg = message.toLowerCase();

  if (msg.match(/deal|offer|sale|discount|cheap|off/i))
    return "🔥 We have amazing deals today! Check out our **Today's Deals** section for up to 60% off on Shoes, Clothing, Electronics and more. Free shipping on orders above ₹999! Want to browse now?";

  if (msg.match(/shoe|sneaker|footwear|nike|adidas|puma|reebok|converse|vans/i))
    return "👟 Great choice! Our **Shoes** collection starts from just ₹799. Top brands: Nike, Adidas, Puma, Converse, Vans, Reebok, New Balance. Sizes 6–12 available. Shall I help you find a specific brand?";

  if (msg.match(/cloth|shirt|dress|jeans|hoodie|jacket|top|tshirt|t-shirt|skirt|wear/i))
    return "👕 Our **Clothing** section has everything from casual tees to formal wear! Brands like H&M, Zara, Levis, Allen Solly starting from ₹299. Free returns within 7 days. Want to explore?";

  if (msg.match(/electron|phone|laptop|headphone|camera|tablet|watch|speaker|gadget|mobile/i))
    return "💻 Explore our **Electronics** store! We have Smartphones from ₹8,999, Laptops from ₹29,999, Headphones from ₹799. Top brands: Apple, Samsung, Sony, JBL, Dell, HP. Want to see deals?";

  if (msg.match(/home|living|furniture|decor|kitchen|bedroom|lamp|cushion|sofa|room/i))
    return "🏠 Transform your space with our **Home & Living** collection! From cozy cushions to stylish lamps, starting at ₹199. Brands: IKEA, Pepperfry, FabIndia. Shall I show you what's popular?";

  if (msg.match(/bag|backpack|tote|clutch|sling|purse|handbag/i))
    return "👜 Our **Bags** collection has Totes, Backpacks, Clutches and more from ₹499! Brands: Coach, Fossil, Samsonite, Lavie, Wildcraft. Perfect for every occasion! Want to browse?";

  if (msg.match(/gift|present|occasion|birthday|anniversary|surprise/i))
    return "🎁 Looking for a gift? Here are some great ideas:\n• 👟 Shoes – from ₹999\n• 🎧 Headphones – from ₹799\n• 👜 Bags – from ₹499\n• ⭐ Jewellery – from ₹99\nAll come with free shipping above ₹999! Shall I help narrow it down?";

  if (msg.match(/ship|delivery|deliver|free ship|how long/i))
    return "🚚 **Shipping Info:**\n• Free shipping on orders above ₹999\n• Standard shipping: ₹99 for orders below ₹999\n• Estimated delivery: 3–5 business days\n• Real-time order tracking available in My Orders ✅";

  if (msg.match(/return|refund|exchange|replace|cancel/i))
    return "↩️ **Return Policy:**\n• 7-day easy returns on all products\n• Go to My Account → My Orders → select order\n• Refund processed in 3–5 business days\n• Cancel pending orders instantly from My Orders ✅";

  if (msg.match(/pay|payment|upi|cod|card|gpay|phonepe|paytm|visa|mastercard/i))
    return "💳 **Payment Methods we accept:**\n• 💵 Cash on Delivery (COD)\n• 📱 UPI — GPay, PhonePe, Paytm\n• 💴 Credit / Debit Cards — Visa, Mastercard, RuPay\nAll payments are 100% secure ✅";

  if (msg.match(/track|order status|where.*order|my order/i))
    return "📦 To track your order:\n1. Go to **My Account** (top right)\n2. Click **My Orders**\n3. Expand any order to see the live tracking timeline\nStatus: Placed → Confirmed → Shipped → Delivered 🚚";

  if (msg.match(/account|login|register|sign up|profile/i))
    return "👤 You can **Login** or **Register** using the button in the top right corner. Once logged in, you can view orders, manage addresses, wishlist and more!";

  if (msg.match(/fashion|jewel|accessory|necklace|earring|sunglasses|watch|belt|scarf/i))
    return "💍 Our **Fashion & Accessories** section has jewellery, sunglasses, belts, scarves and more starting from just ₹99! Perfect for gifting too. Want to explore?";

  if (msg.match(/hello|hi|hey|good morning|good evening|namaste/i))
    return "👋 Hi there! I'm **LuxeBot**, your smart shopping assistant at Luxe Market! I can help you find products, check deals, answer questions about orders, shipping, returns and more. What are you looking for today?";

  if (msg.match(/thank|thanks|great|awesome|helpful|good/i))
    return "😊 You're welcome! Happy to help. Feel free to ask me anything about products, orders or deals. Happy shopping at Luxe Market! 🛍️";

  if (msg.match(/price|cost|how much|budget|afford|cheap|expensive/i))
    return "💰 We have products for every budget!\n• Budget picks from ₹99\n• Shoes from ₹799\n• Clothing from ₹299\n• Electronics from ₹399\n• Free shipping above ₹999! What category interests you?";

  // Default
  return "🛍️ I'm here to help you shop smarter at **Luxe Market**! You can ask me about:\n• Products — Shoes, Clothing, Electronics, Home & Living\n• Deals & Offers\n• Shipping & Delivery\n• Returns & Refunds\n• Payment Methods\n• Order Tracking\nWhat would you like to know?";
}

router.post("/chat", async (req, res) => {
  try {
    const { message, history = [] } = req.body;
    if (!message?.trim()) return res.status(400).json({ error: "Message is required" });

    // Try Azure OpenAI first, fall back to local if unavailable
    try {
      const response = await fetch(process.env.AZURE_OPENAI_ENDPOINT!, {
        method: "POST",
        headers: { "Content-Type": "application/json", "api-key": process.env.AZURE_OPENAI_KEY! },
        body: JSON.stringify({
          messages: [
            {
              role: "system",
              content: `You are LuxeBot, a smart and friendly shopping assistant for Luxe Market, a premium multi-vendor e-commerce platform.

Your responsibilities:
- Help users find products based on price, category, brand
- Suggest items for gifts, occasions, and deals
- Answer questions about orders, shipping, returns, and payment
- Be polite, short, and helpful
- Recommend products with prices if possible
- Encourage users to browse or add items to cart

Platform Context:
- Categories available: Shoes, Bags, Clothing, Electronics, Home & Living, Fashion
- Brands in Shoes: Nike, Adidas, Puma, Reebok, Converse, Vans, New Balance, Under Armour, Skechers, ASICS
- Brands in Clothing: H&M, Zara, Levis, Allen Solly, Van Heusen, Biba, Uniqlo, Nike, Adidas
- Brands in Electronics: Apple, Samsung, Sony, JBL, Boat, OnePlus, Realme, Dell, HP, Lenovo, Canon
- Brands in Bags: Coach, Michael Kors, Fossil, Samsonite, Wildcraft, Lavie, Caprese
- Price ranges: Shoes ₹799–₹8,999 | Clothing ₹299–₹4,999 | Electronics ₹399–₹19,999 | Bags ₹499–₹12,999
- Free shipping on orders above ₹999
- Payment methods: COD, UPI (GPay, PhonePe, Paytm), Credit/Debit Cards
- Return policy: 7 days easy return
- Order tracking: Placed → Confirmed → Shipped → Delivered
Keep responses short (2-4 lines), friendly, use emojis occasionally.`,
            },
            ...history,
            { role: "user", content: message },
          ],
          max_tokens: 500,
          temperature: 0.7,
        }),
        signal: AbortSignal.timeout(8000), // 8s timeout
      });

      const data: any = await response.json();
      if (data.error) throw new Error(data.error.message);
      return res.json({ reply: data.choices[0].message.content });

    } catch (azureErr: any) {
      // Azure unavailable — use smart local fallback silently
      console.warn("[LuxeBot] Azure unavailable, using local fallback:", azureErr.message);
      return res.json({ reply: localFallback(message) });
    }

  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

router.post("/generate-image", async (req, res) => {
  try {
    const { prompt } = req.body;
    const response = await fetch(process.env.AZURE_DALLE_ENDPOINT!, {
      method: "POST",
      headers: { "Content-Type": "application/json", "api-key": process.env.AZURE_DALLE_KEY! },
      body: JSON.stringify({ prompt, n: 1, size: "1024x1024" }),
    });
    const data: any = await response.json();
    if (data.error) return res.status(400).json({ error: data.error.message });
    res.json({ url: data.data[0].url });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

export default router;
