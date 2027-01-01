import type { BlogPost, Category, Product, ProductReview } from "@/types/database";

const NOW = "2026-11-20T10:00:00.000Z";

export const FALLBACK_CATEGORIES: Category[] = [
  {
    id: "cat-mens-fashion",
    name: "Men's Fashion",
    slug: "mens-fashion",
    description:
      "Tailored essentials, elevated streetwear, breathable linens, and modern outerwear crafted for everyday confidence.",
    image_url: "/images/categories/mens-fashion.jpg",
    display_order: 1,
    product_count: 2,
  },
  {
    id: "cat-womens-fashion",
    name: "Women's Fashion",
    slug: "womens-fashion",
    description:
      "Effortless silhouettes, contemporary dresses, structured blazers, and versatile wardrobe staples.",
    image_url: "/images/categories/womens-fashion.jpg",
    display_order: 2,
    product_count: 2,
  },
  {
    id: "cat-electronics",
    name: "Electronics",
    slug: "electronics",
    description:
      "Precision audio, smart wearables, GaN fast chargers, and productivity tech engineered for seamless living.",
    image_url: "/images/categories/electronics.jpg",
    display_order: 3,
    product_count: 3,
  },
  {
    id: "cat-beauty-personal-care",
    name: "Beauty & Personal Care",
    slug: "beauty-personal-care",
    description:
      "Dermatologist-tested serums, botanical cleansers, grooming kits, and clean daily skincare rituals.",
    image_url: "/images/categories/beauty-personal-care.jpg",
    display_order: 4,
    product_count: 2,
  },
  {
    id: "cat-home-living",
    name: "Home & Living",
    slug: "home-living",
    description:
      "Minimalist ceramic tableware, architectural lamps, organic bedding, and smart home accents.",
    image_url: "/images/categories/home-living.jpg",
    display_order: 5,
    product_count: 2,
  },
  {
    id: "cat-shoes-footwear",
    name: "Shoes & Footwear",
    slug: "shoes-footwear",
    description:
      "Cushioned running sneakers, handcrafted leather loafers, and all-terrain everyday footwear.",
    image_url: "/images/categories/shoes-footwear.jpg",
    display_order: 6,
    product_count: 2,
  },
  {
    id: "cat-accessories",
    name: "Accessories",
    slug: "accessories",
    description:
      "Full-grain leather wallets, polarized sunglasses, minimalist watches, and travel backpacks.",
    image_url: "/images/categories/accessories.jpg",
    display_order: 7,
    product_count: 2,
  },
  {
    id: "cat-kids-collection",
    name: "Kids Collection",
    slug: "kids-collection",
    description:
      "Soft organic cotton outfits, durable play-ready sneakers, and educational essentials for growing explorers.",
    image_url: "/images/categories/kids-collection.jpg",
    display_order: 8,
    product_count: 2,
  },
];

const catMap = new Map(FALLBACK_CATEGORIES.map((c) => [c.id, c]));

export const FALLBACK_PRODUCTS: Product[] = [
  {
    id: "prod-1",
    name: "VantaApex Tailored Merino Overshirt",
    slug: "vantaapex-tailored-merino-overshirt",
    sku: "SV-MF-001",
    short_description: "Breathable brushed merino-cotton overshirt with concealed placket.",
    description:
      "Designed for effortless layering across seasons, the VantaApex Tailored Merino Overshirt blends ultra-fine merino wool with organic combed cotton. Features matte horn buttons, reinforced twin chest pockets, and a clean architectural drape.",
    regular_price: 3999,
    discount_price: 2999,
    category_id: "cat-mens-fashion",
    category: catMap.get("cat-mens-fashion"),
    images: ["/images/products/mens-overshirt-1.jpg", "/images/categories/mens-fashion.jpg"],
    stock_quantity: 34,
    is_featured: true,
    is_trending: true,
    is_bestseller: true,
    is_new_arrival: false,
    is_active: true,
    rating_avg: 4.8,
    rating_count: 3,
    meta_title: "VantaApex Tailored Merino Overshirt | ShopVanta",
    meta_description:
      "Shop the VantaApex Tailored Merino Overshirt at ShopVanta. Breathable brushed merino-cotton blend with concealed placket, twin pockets & Pan-India delivery.",
    created_at: NOW,
  },
  {
    id: "prod-2",
    name: "Obsidian Selvedge Stretch Chinos",
    slug: "obsidian-selvedge-stretch-chinos",
    sku: "SV-MF-002",
    short_description: "Tapered smart-casual chinos with 4-way comfort stretch.",
    description:
      "Cut with a modern tailored taper, our Obsidian Selvedge Stretch Chinos transition seamlessly from desk to dinner. Built with breathable 280gsm twill and a hidden zip security pocket.",
    regular_price: 2799,
    discount_price: 2199,
    category_id: "cat-mens-fashion",
    category: catMap.get("cat-mens-fashion"),
    images: ["/images/products/mens-chinos-1.jpg", "/images/blog/capsule-wardrobe.jpg"],
    stock_quantity: 48,
    is_featured: false,
    is_trending: true,
    is_bestseller: false,
    is_new_arrival: true,
    is_active: true,
    rating_avg: 4.7,
    rating_count: 3,
    meta_title: "Obsidian Selvedge Stretch Chinos | ShopVanta",
    meta_description:
      "Buy Obsidian Selvedge Stretch Chinos at ShopVanta. Tailored 280gsm twill men's chinos with 4-way comfort stretch and hidden zip security pocket for daily wear.",
    created_at: NOW,
  },
  {
    id: "prod-3",
    name: "Sienna Belted Linen Midi Dress",
    slug: "sienna-belted-linen-midi-dress",
    sku: "SV-WF-001",
    short_description: "European flax linen midi dress with sculpted waist tie.",
    description:
      "Crafted from pre-washed European flax linen, the Sienna Belted Linen Midi Dress offers airy comfort and timeless poise. Finished with deep side pockets, mother-of-pearl buttons, and an adjustable sash belt.",
    regular_price: 4499,
    discount_price: 3499,
    category_id: "cat-womens-fashion",
    category: catMap.get("cat-womens-fashion"),
    images: ["/images/products/womens-dress-1.jpg", "/images/categories/womens-fashion.jpg"],
    stock_quantity: 27,
    is_featured: true,
    is_trending: true,
    is_bestseller: true,
    is_new_arrival: false,
    is_active: true,
    rating_avg: 4.9,
    rating_count: 3,
    meta_title: "Sienna Belted Linen Midi Dress | ShopVanta",
    meta_description:
      "Shop Sienna Belted Linen Midi Dress at ShopVanta. Crafted from breathable pre-washed European flax linen with deep side pockets and adjustable waist tie.",
    created_at: NOW,
  },
  {
    id: "prod-4",
    name: "Atelier Double-Breasted Wool Blazer",
    slug: "atelier-double-breasted-wool-blazer",
    sku: "SV-WF-002",
    short_description: "Structured ivory-lined blazer with peak lapels.",
    description:
      "Tailored to sharpen any silhouette, the Atelier Double-Breasted Blazer features wrinkle-resistant suiting fabric, smooth satin lining, and crisp orange-piped interior detailing.",
    regular_price: 5999,
    discount_price: 4799,
    category_id: "cat-womens-fashion",
    category: catMap.get("cat-womens-fashion"),
    images: ["/images/products/womens-blazer-1.jpg", "/images/blog/capsule-wardrobe.jpg"],
    stock_quantity: 19,
    is_featured: true,
    is_trending: false,
    is_bestseller: false,
    is_new_arrival: true,
    is_active: true,
    rating_avg: 4.8,
    rating_count: 3,
    meta_title: "Atelier Double-Breasted Wool Blazer | ShopVanta",
    meta_description:
      "Explore Atelier Double-Breasted Wool Blazer at ShopVanta. Structured wrinkle-resistant women's blazer with satin lining and peak lapels for work or evening.",
    created_at: NOW,
  },
  {
    id: "prod-5",
    name: "VantaSound ANC Studio Headphones",
    slug: "vantasound-anc-studio-headphones",
    sku: "SV-EL-001",
    short_description: "45dB hybrid active noise cancellation with 50-hour battery.",
    description:
      "Engineered with 40mm custom titanium drivers, spatial audio calibration, and memory-foam protein leather earcups. Switch effortlessly between dual-device Bluetooth 5.4 and lossless USB-C wired playback.",
    regular_price: 12999,
    discount_price: 8999,
    category_id: "cat-electronics",
    category: catMap.get("cat-electronics"),
    images: [
      "/images/products/electronics-headphones-1.jpg",
      "/images/blog/audio-buying-guide.jpg",
    ],
    stock_quantity: 42,
    is_featured: true,
    is_trending: true,
    is_bestseller: true,
    is_new_arrival: false,
    is_active: true,
    rating_avg: 4.9,
    rating_count: 3,
    meta_title: "VantaSound ANC Studio Headphones & Wireless Headset | ShopVanta",
    meta_description:
      "Shop VantaSound ANC Studio Headphones at ShopVanta. Wireless hybrid 45dB noise cancelling headset with 40mm drivers, 50-hour battery & USB-C lossless audio.",
    created_at: NOW,
  },
  {
    id: "prod-6",
    name: "PulseWatch AMOLED Smart Titanium",
    slug: "pulsewatch-amoled-smart-titanium",
    sku: "SV-EL-002",
    short_description: "1.43-inch sapphire AMOLED smartwatch with dual-band GPS.",
    description:
      "Track workouts, sleep recovery, SpO2, and Bluetooth calls from an aerospace-grade titanium bezel. Rated 5ATM waterproof with 14 days of real-world battery endurance.",
    regular_price: 9999,
    discount_price: 7499,
    category_id: "cat-electronics",
    category: catMap.get("cat-electronics"),
    images: ["/images/products/electronics-watch-1.jpg", "/images/hero-showcase.jpg"],
    stock_quantity: 30,
    is_featured: true,
    is_trending: true,
    is_bestseller: false,
    is_new_arrival: true,
    is_active: true,
    rating_avg: 4.7,
    rating_count: 3,
    meta_title: "PulseWatch AMOLED Smart Titanium | ShopVanta",
    meta_description:
      "Buy PulseWatch AMOLED Smart Titanium smartwatch at ShopVanta. 1.43-inch sapphire AMOLED display, dual-band GPS, 5ATM waterproofing, and 14-day battery.",
    created_at: NOW,
  },
  {
    id: "prod-7",
    name: "VoltCore 100W GaN Fast Charger",
    slug: "voltcore-100w-gan-fast-charger",
    sku: "SV-EL-003",
    short_description: "4-port USB-C PD 3.0 & USB-A compact GaN travel adapter.",
    description:
      "Power your laptop, tablet, and smartphone simultaneously from one pocket-sized GaN III power brick with active thermal monitoring.",
    regular_price: 3499,
    discount_price: 2499,
    category_id: "cat-electronics",
    category: catMap.get("cat-electronics"),
    images: ["/images/products/electronics-charger-1.jpg", "/images/categories/electronics.jpg"],
    stock_quantity: 65,
    is_featured: false,
    is_trending: false,
    is_bestseller: true,
    is_new_arrival: true,
    is_active: true,
    rating_avg: 4.8,
    rating_count: 3,
    meta_title: "VoltCore 100W GaN Fast Charger | ShopVanta",
    meta_description:
      "Shop VoltCore 100W GaN Fast Charger at ShopVanta. Compact 4-port USB-C PD 3.0 and USB-A GaN III power adapter for laptops, tablets, and smartphones.",
    created_at: NOW,
  },
  {
    id: "prod-8",
    name: "LumiGlow Vitamin C 15% + Ferulic Serum",
    slug: "lumiglow-vitamin-c-ferulic-serum",
    sku: "SV-BP-001",
    short_description: "Stabilized brightening serum for radiance and even skin tone.",
    description:
      "Formulated with 15% L-Ascorbic Acid, Vitamin E, and Ferulic Acid in a light-blocking amber dropper bottle to visibly boost glow and defend against daily oxidative stress.",
    regular_price: 1499,
    discount_price: 1099,
    category_id: "cat-beauty-personal-care",
    category: catMap.get("cat-beauty-personal-care"),
    images: ["/images/products/beauty-serum-1.jpg", "/images/blog/skincare-routine.jpg"],
    stock_quantity: 85,
    is_featured: true,
    is_trending: true,
    is_bestseller: true,
    is_new_arrival: false,
    is_active: true,
    rating_avg: 4.8,
    rating_count: 3,
    meta_title: "LumiGlow Vitamin C 15% + Ferulic Serum | ShopVanta",
    meta_description:
      "Shop LumiGlow Vitamin C 15% + Ferulic Acid Serum at ShopVanta. Stabilized daily brightening skincare serum in amber glass for radiant, even-toned skin.",
    created_at: NOW,
  },
  {
    id: "prod-9",
    name: "PureBotanics Ceramide Barrier Cream",
    slug: "purebotanics-ceramide-barrier-cream",
    sku: "SV-BP-002",
    short_description: "72-hour deep hydration with 5 bio-identical ceramides.",
    description:
      "Fragrance-free restorative moisturizer enriched with squalane, niacinamide, and five essential ceramides to calm and fortify sensitive skin barriers.",
    regular_price: 1199,
    discount_price: 899,
    category_id: "cat-beauty-personal-care",
    category: catMap.get("cat-beauty-personal-care"),
    images: ["/images/products/beauty-cream-1.jpg", "/images/categories/beauty-personal-care.jpg"],
    stock_quantity: 72,
    is_featured: false,
    is_trending: true,
    is_bestseller: false,
    is_new_arrival: true,
    is_active: true,
    rating_avg: 4.7,
    rating_count: 3,
    meta_title: "PureBotanics Ceramide Barrier Cream | ShopVanta",
    meta_description:
      "Buy PureBotanics Ceramide Barrier Cream at ShopVanta. Fragrance-free daily moisturizer with 5 bio-identical ceramides, squalane, and niacinamide for dry skin.",
    created_at: NOW,
  },
  {
    id: "prod-10",
    name: "NordicArc Matte Desk & Reading Lamp",
    slug: "nordicarc-matte-desk-reading-lamp",
    sku: "SV-HL-001",
    short_description: "Stepless warm-to-daylight dimmable LED architectural lamp.",
    description:
      "Precision-milled aluminum housing in matte obsidian black with a weighted base, touch brightness slider, and CRI 95+ eye-comfort illumination.",
    regular_price: 4299,
    discount_price: 3299,
    category_id: "cat-home-living",
    category: catMap.get("cat-home-living"),
    images: ["/images/products/home-lamp-1.jpg", "/images/blog/home-living-upgrades.jpg"],
    stock_quantity: 28,
    is_featured: true,
    is_trending: false,
    is_bestseller: true,
    is_new_arrival: false,
    is_active: true,
    rating_avg: 4.8,
    rating_count: 3,
    meta_title: "NordicArc Matte Desk & Reading Lamp | ShopVanta",
    meta_description:
      "Shop NordicArc Matte Desk & Reading Lamp at ShopVanta. Milled aluminum architectural LED lamp with stepless dimming and CRI 95+ eye-comfort illumination.",
    created_at: NOW,
  },
  {
    id: "prod-11",
    name: "Kanso Stoneware 12-Piece Dinner Set",
    slug: "kanso-stoneware-12-piece-dinner-set",
    sku: "SV-HL-002",
    short_description: "Kiln-fired matte white & terracotta rim ceramic tableware.",
    description:
      "Hand-glazed lead-free stoneware featuring 4 dinner plates, 4 salad plates, and 4 deep pasta bowls. Dishwasher, microwave, and oven safe.",
    regular_price: 5499,
    discount_price: 4199,
    category_id: "cat-home-living",
    category: catMap.get("cat-home-living"),
    images: ["/images/products/home-stoneware-1.jpg", "/images/categories/home-living.jpg"],
    stock_quantity: 22,
    is_featured: false,
    is_trending: true,
    is_bestseller: false,
    is_new_arrival: true,
    is_active: true,
    rating_avg: 4.9,
    rating_count: 3,
    meta_title: "Kanso Stoneware 12-Piece Dinner Set | ShopVanta",
    meta_description:
      "Explore Kanso Stoneware 12-Piece Dinner Set at ShopVanta. Kiln-fired lead-free matte ceramic dinnerware safe for dishwasher, microwave, and oven use.",
    created_at: NOW,
  },
  {
    id: "prod-12",
    name: "AeroStride Carbon Cloud Runners",
    slug: "aerostride-carbon-cloud-runners",
    sku: "SV-SF-001",
    short_description: "Responsive dual-density foam running & training sneakers.",
    description:
      "Built with an engineered knit upper, nitrogen-infused midsole cushioning, and high-abrasion carbon rubber outsole for effortless daily miles and city comfort.",
    regular_price: 5499,
    discount_price: 3999,
    category_id: "cat-shoes-footwear",
    category: catMap.get("cat-shoes-footwear"),
    images: ["/images/products/shoes-runners-1.jpg", "/images/categories/shoes-footwear.jpg"],
    stock_quantity: 40,
    is_featured: true,
    is_trending: true,
    is_bestseller: true,
    is_new_arrival: false,
    is_active: true,
    rating_avg: 4.8,
    rating_count: 3,
    meta_title: "AeroStride Carbon Cloud Runners | ShopVanta",
    meta_description:
      "Shop AeroStride Carbon Cloud Runners at ShopVanta. Lightweight running & training sneakers with breathable knit upper, dual-density foam & carbon rubber grip.",
    created_at: NOW,
  },
  {
    id: "prod-13",
    name: "Verona Handcrafted Leather Loafers",
    slug: "verona-handcrafted-leather-loafers",
    sku: "SV-SF-002",
    short_description: "Supple full-grain penny loafers with cushioned orthotic insole.",
    description:
      "Hand-stitched Blake construction using ethically tanned full-grain leather that molds naturally to your foot for boardroom or weekend refinement.",
    regular_price: 4999,
    discount_price: 3899,
    category_id: "cat-shoes-footwear",
    category: catMap.get("cat-shoes-footwear"),
    images: ["/images/products/shoes-loafers-1.jpg", "/images/categories/shoes-footwear.jpg"],
    stock_quantity: 24,
    is_featured: false,
    is_trending: false,
    is_bestseller: true,
    is_new_arrival: true,
    is_active: true,
    rating_avg: 4.7,
    rating_count: 3,
    meta_title: "Verona Handcrafted Leather Loafers | ShopVanta",
    meta_description:
      "Buy Verona Handcrafted Leather Loafers at ShopVanta. Full-grain Blake-stitched penny loafers with cushioned orthotic insole for office and weekend wear.",
    created_at: NOW,
  },
  {
    id: "prod-14",
    name: "NomadPro 24L Weatherproof Laptop Pack",
    slug: "nomadpro-24l-weatherproof-laptop-pack",
    sku: "SV-AC-001",
    short_description: "Ballistic nylon commuter backpack with 16-inch suspended sleeve.",
    description:
      "Organized with magnetic quick-access pockets, waterproof YKK zippers, luggage pass-through strap, and breathable contoured back padding.",
    regular_price: 3999,
    discount_price: 2999,
    category_id: "cat-accessories",
    category: catMap.get("cat-accessories"),
    images: [
      "/images/products/accessories-backpack-1.jpg",
      "/images/categories/accessories.jpg",
    ],
    stock_quantity: 55,
    is_featured: true,
    is_trending: true,
    is_bestseller: true,
    is_new_arrival: false,
    is_active: true,
    rating_avg: 4.9,
    rating_count: 3,
    meta_title: "NomadPro 24L Weatherproof Laptop Pack | ShopVanta",
    meta_description:
      "Shop NomadPro 24L Weatherproof Laptop Backpack at ShopVanta. Ballistic nylon commuter pack with 16-inch suspended sleeve, waterproof zippers & travel strap.",
    created_at: NOW,
  },
  {
    id: "prod-15",
    name: "Helios Polarized Acetate Sunglasses",
    slug: "helios-polarized-acetate-sunglasses",
    sku: "SV-AC-002",
    short_description: "UV400 polarized Japanese TAC lenses in Italian bio-acetate.",
    description:
      "Scratch-resistant anti-glare polarized optics set in lightweight hand-polished frames with spring hinges and hard travel case.",
    regular_price: 2199,
    discount_price: 1599,
    category_id: "cat-accessories",
    category: catMap.get("cat-accessories"),
    images: [
      "/images/products/accessories-sunglasses-1.jpg",
      "/images/categories/accessories.jpg",
    ],
    stock_quantity: 60,
    is_featured: false,
    is_trending: true,
    is_bestseller: false,
    is_new_arrival: true,
    is_active: true,
    rating_avg: 4.8,
    rating_count: 3,
    meta_title: "Helios Polarized Acetate Sunglasses | ShopVanta",
    meta_description:
      "Shop Helios Polarized Acetate Sunglasses at ShopVanta. Anti-glare UV400 Japanese TAC polarized lenses in hand-polished Italian bio-acetate frames with case.",
    created_at: NOW,
  },
  {
    id: "prod-16",
    name: "LittleExplorer Organic Knit Pullover Set",
    slug: "littleexplorer-organic-hoodie-jogger-set",
    sku: "SV-KC-001",
    short_description: "100% GOTS organic cotton knit play set for kids.",
    description:
      "Ultra-soft, pre-shrunk organic cotton knit gentle on sensitive skin, reinforced for active play and easy machine washing.",
    regular_price: 1999,
    discount_price: 1499,
    category_id: "cat-kids-collection",
    category: catMap.get("cat-kids-collection"),
    images: ["/images/products/kids-set-1.jpg", "/images/categories/kids-collection.jpg"],
    stock_quantity: 52,
    is_featured: true,
    is_trending: false,
    is_bestseller: true,
    is_new_arrival: true,
    is_active: true,
    rating_avg: 4.9,
    rating_count: 3,
    meta_title: "LittleExplorer Organic Knit Pullover Set | ShopVanta",
    meta_description:
      "Shop LittleExplorer Organic Knit Pullover Set at ShopVanta. Soft 100% GOTS organic cotton 2-piece kids outfit gentle on sensitive skin and machine washable.",
    created_at: NOW,
  },
  {
    id: "prod-17",
    name: "JuniorDash Canvas Cloud Sneakers",
    slug: "juniordash-velcro-cloud-sneakers",
    sku: "SV-KC-002",
    short_description: "Easy-on lightweight kids canvas sneakers with flex sole.",
    description:
      "Designed for growing feet with wide toe boxes, machine-washable breathable canvas, and non-marking grip soles.",
    regular_price: 1799,
    discount_price: 1349,
    category_id: "cat-kids-collection",
    category: catMap.get("cat-kids-collection"),
    images: ["/images/products/kids-shoes-1.jpg", "/images/categories/kids-collection.jpg"],
    stock_quantity: 38,
    is_featured: false,
    is_trending: true,
    is_bestseller: false,
    is_new_arrival: true,
    is_active: true,
    rating_avg: 4.7,
    rating_count: 3,
    meta_title: "JuniorDash Canvas Cloud Sneakers | ShopVanta",
    meta_description:
      "Buy JuniorDash Canvas Cloud Sneakers at ShopVanta. Easy-on lightweight kids canvas shoes with wide toe box, breathable upper & flexible non-marking sole.",
    created_at: NOW,
  },
];

export const FALLBACK_REVIEWS: ProductReview[] = [
  {
    id: "rev-1",
    product_id: "prod-5",
    customer_id: null,
    author_name: "Aarav Mehta",
    rating: 5,
    title: "Studio-grade clarity and zero commute noise",
    comment:
      "Wore these on a 4-hour flight and daily metro rides. Battery easily lasted the entire week and USB-C audio is super crisp.",
    is_verified_purchase: true,
    created_at: "2026-11-12T08:00:00.000Z",
  },
  {
    id: "rev-2",
    product_id: "prod-5",
    customer_id: null,
    author_name: "Priya Nair",
    rating: 5,
    title: "Lightweight comfort for 8-hour workdays",
    comment:
      "Memory foam pads do not overheat, and multipoint switching between my MacBook and phone works seamlessly.",
    is_verified_purchase: true,
    created_at: "2026-11-14T11:30:00.000Z",
  },
  {
    id: "rev-3",
    product_id: "prod-1",
    customer_id: null,
    author_name: "Rohan Kapoor",
    rating: 5,
    title: "Sharp drape and breathable merino blend",
    comment:
      "Feels substantial without feeling heavy. Works equally well layered over a white tee or buttoned up for client meetings.",
    is_verified_purchase: true,
    created_at: "2026-11-15T14:15:00.000Z",
  },
];

export const FALLBACK_BLOG_POSTS: BlogPost[] = [
  {
    id: "blog-1",
    title: "How to Build a Versatile Capsule Wardrobe for Work and Weekends",
    slug: "build-versatile-capsule-wardrobe-work-weekends",
    excerpt:
      "Discover the 10 timeless pieces across men's and women's fashion that maximize outfit combinations while cutting clutter.",
    content: `## Why a Capsule Wardrobe Works

Shopping smart starts with choosing fabrics and silhouettes that transition effortlessly across occasions. Instead of chasing fleeting micro-trends, anchoring your closet with breathable European linen, brushed merino overshirts, and tailored neutral trousers lets you create over 25 sharp outfits from just 10 core garments.

### 1. Start with Three Core Neutrals
Stick to crisp white, obsidian black, and warm sand tones, then add a single accent color—like burnt orange—in accessories or footwear.

### 2. Prioritize Natural Performance Fabrics
Look for pre-washed flax linen, combed organic cotton, and merino blends that regulate temperature and retain shape after repeated washes.

### 3. Elevate with Footwear & Carry
Swapping structured leather loafers for cushioned cloud runners instantly shifts an outfit from boardroom polish to weekend ease.`,
    featured_image: "/images/blog/capsule-wardrobe.jpg",
    image_alt: "Minimalist capsule wardrobe clothing arranged on rack",
    category: "Fashion",
    author_name: "Ananya Sharma",
    is_published: true,
    published_at: "2026-11-14T09:00:00.000Z",
    meta_title: "How to Build a Versatile Capsule Wardrobe | ShopVanta Blog",
    meta_description:
      "Learn how to curate a timeless 10-piece capsule wardrobe for work and weekends with ShopVanta.",
  },
  {
    id: "blog-2",
    title: "ANC Headphones vs Earbuds: Choosing the Right Audio Companion in 2026",
    slug: "anc-headphones-vs-earbuds-buying-guide",
    excerpt:
      "From battery endurance and active noise cancellation to lossless USB-C listening, here is how to pick the ideal everyday audio gear.",
    content: `## Finding Your Ideal Sound Profile

Whether you commute daily, work in an open studio, or take long flights, active noise cancellation (ANC) has become essential for deep focus.

### Over-Ear Studio Headphones
Over-ear designs like the VantaSound ANC Studio Headphones deliver larger 40mm drivers, superior passive isolation, and up to 50 hours of playback per charge—making them unbeatable for flights and deep-work sessions.

### Multi-Device Connectivity
Always verify Bluetooth 5.3+ multipoint pairing so your audio switches cleanly from laptop video calls to smartphone music.

### Powering Everything Together
Pair your audio kit with a compact 100W GaN charger to top up your headphones, laptop, and smartwatch with a single travel brick.`,
    featured_image: "/images/blog/audio-buying-guide.jpg",
    image_alt: "Black and orange studio ANC wireless headphones on desk",
    category: "Tech & Gadgets",
    author_name: "Vikram Rao",
    is_published: true,
    published_at: "2026-11-16T10:30:00.000Z",
    meta_title: "ANC Headphones vs Earbuds Buying Guide | ShopVanta Blog",
    meta_description:
      "Compare active noise cancellation, battery life, and comfort to pick the best audio gear.",
  },
  {
    id: "blog-3",
    title: "5 Minimalist Home & Living Upgrades That Instantly Transform Any Room",
    slug: "minimalist-home-living-upgrades-transform-room",
    excerpt:
      "Warm CRI 95+ architectural lighting and tactile stoneware make small spaces feel calmer, brighter, and intentionally designed.",
    content: `## Design Calm Into Your Everyday Space

You do not need a full renovation to refresh your home. Thoughtful lighting and honest natural materials deliver the highest visual impact per rupee.

### Layered Lighting Matters
Swap harsh overhead bulbs for dimmable warm-to-daylight desk and accent lamps with high color rendering (CRI 95+).

### Tactile Dining Rituals
Kiln-fired matte stoneware brings restaurant-grade warmth to morning coffee and weeknight dinners alike.`,
    featured_image: "/images/blog/home-living-upgrades.jpg",
    image_alt: "Minimalist architectural desk lamp and matte stoneware dining setup",
    category: "Home Living",
    author_name: "Meera Krishnan",
    is_published: true,
    published_at: "2026-11-18T12:00:00.000Z",
    meta_title: "5 Minimalist Home & Living Upgrades | ShopVanta Blog",
    meta_description:
      "Discover simple lighting and tableware upgrades that elevate modern home interiors.",
  },
  {
    id: "blog-4",
    title: "Smart Skincare Layering: Morning vs Evening Routine Explained",
    slug: "smart-skincare-layering-morning-evening-routine",
    excerpt:
      "Maximize hydration and radiance by pairing stabilized Vitamin C in the morning with ceramide barrier repair at night.",
    content: `## Simplicity Beats 10-Step Complexity

Dermatologists consistently emphasize consistency over complexity. A focused morning shield and evening repair routine delivers visible results without overwhelming your skin.

### Morning: Brighten & Defend
Cleanse gently, apply 3–4 drops of stabilized 15% Vitamin C + Ferulic serum on dry skin, seal with lightweight moisturizer, and finish with broad-spectrum SPF.

### Evening: Restore the Barrier
After cleansing away the day, apply a five-ceramide barrier cream to lock in moisture overnight and wake up with calm, resilient skin.`,
    featured_image: "/images/blog/skincare-routine.jpg",
    image_alt: "Vitamin C amber dropper bottle and ceramide moisturizer on clean surface",
    category: "Beauty",
    author_name: "Dr. Kavya Iyer",
    is_published: true,
    published_at: "2026-11-19T15:00:00.000Z",
    meta_title: "Smart Skincare Layering Guide | ShopVanta Blog",
    meta_description:
      "Learn how to layer Vitamin C serum and ceramide moisturizer for healthy glowing skin.",
  },
];
