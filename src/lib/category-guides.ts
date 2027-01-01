export interface CategorySeoGuide {
  slug: string;
  metaTitle: string;
  metaDescription: string;
  guideHeading: string;
  guideIntro: string;
  buyingTips: Array<{ title: string; detail: string }>;
  relatedBlog: {
    slug: string;
    title: string;
  };
  relatedCategories: Array<{
    slug: string;
    name: string;
  }>;
}

export const CATEGORY_SEO_GUIDES: Record<string, CategorySeoGuide> = {
  "mens-fashion": {
    slug: "mens-fashion",
    metaTitle: "Men's Fashion Online — Overshirts & Stretch Chinos",
    metaDescription:
      "Shop Men's Fashion at ShopVanta: tailored merino-cotton overshirts and 4-way stretch chinos crafted for breathable comfort and versatile everyday styling.",
    guideHeading: "Men's Fashion Buying Guide: Fit, Fabric & Everyday Layering",
    guideIntro:
      "Building a dependable men's wardrobe starts with breathable natural fibers and clean tailoring. Focus on mid-weight merino-cotton overshirts and stretch twill chinos that transition smoothly from workdays to weekend travel.",
    buyingTips: [
      {
        title: "Choose Breathable All-Season Fabrics",
        detail:
          "Look for combed cotton-merino blends and 280gsm stretch twill that hold their structure without trapping heat.",
      },
      {
        title: "Prioritize Versatile Neutral Tones",
        detail:
          "Pair charcoal, obsidian, and warm sand pieces so shirts and trousers mix effortlessly across outfits.",
      },
      {
        title: "Check Tailoring & Pocket Utility",
        detail:
          "Concealed plackets, reinforced chest pockets, and hidden zip security pockets add function without bulk.",
      },
    ],
    relatedBlog: {
      slug: "build-versatile-capsule-wardrobe-work-weekends",
      title: "How to Build a Versatile Capsule Wardrobe for Work and Weekends",
    },
    relatedCategories: [
      { slug: "shoes-footwear", name: "Shoes & Footwear" },
      { slug: "accessories", name: "Accessories" },
    ],
  },
  "womens-fashion": {
    slug: "womens-fashion",
    metaTitle: "Women's Fashion Online — Linen Dresses & Blazers",
    metaDescription:
      "Explore Women's Fashion at ShopVanta: breathable European flax linen midi dresses and structured double-breasted blazers for effortless work-to-evening wear.",
    guideHeading: "Women's Fashion Buying Guide: Silhouettes & Natural Fabrics",
    guideIntro:
      "Thoughtful women's essentials balance airy movement with sharp structure. Pre-washed European flax linen keeps you cool in warm weather, while wrinkle-resistant tailored blazers elevate any smart-casual look.",
    buyingTips: [
      {
        title: "Pre-Washed Flax Linen for Warm Climates",
        detail:
          "European flax linen softens with every wash and offers natural airflow, ideal for all-day comfort.",
      },
      {
        title: "Structured Blazers with Smooth Lining",
        detail:
          "A satin-lined double-breasted blazer layers cleanly over dresses or trousers without creasing during commutes.",
      },
      {
        title: "Functional Details That Matter",
        detail:
          "Adjustable waist ties and deep side pockets make everyday dresses practical as well as refined.",
      },
    ],
    relatedBlog: {
      slug: "build-versatile-capsule-wardrobe-work-weekends",
      title: "How to Build a Versatile Capsule Wardrobe for Work and Weekends",
    },
    relatedCategories: [
      { slug: "accessories", name: "Accessories" },
      { slug: "beauty-personal-care", name: "Beauty & Personal Care" },
    ],
  },
  electronics: {
    slug: "electronics",
    metaTitle: "Electronics Online — ANC Headphones, Smartwatches & GaN",
    metaDescription:
      "Shop Electronics at ShopVanta: 45dB hybrid ANC studio headphones & headsets, titanium AMOLED smartwatches, and 100W GaN fast chargers with Pan-India delivery.",
    guideHeading: "Electronics Buying Guide: Audio Headsets, Wearables & Fast Charging",
    guideIntro:
      "Choosing reliable everyday tech comes down to battery endurance, build materials, and modern connectivity. Whether you need wireless ANC studio headphones for focused calls and music, a dual-band GPS smartwatch, or a compact GaN charger, match specs to your daily routine.",
    buyingTips: [
      {
        title: "ANC Headphones & Wireless Headsets",
        detail:
          "Look for hybrid active noise cancellation (40dB+), Bluetooth 5.4 multipoint pairing, and USB-C lossless audio for work and travel.",
      },
      {
        title: "AMOLED Smartwatches & Fitness Tracking",
        detail:
          "Sapphire glass, 5ATM water resistance, and multi-day battery life ensure durability during workouts and daily wear.",
      },
      {
        title: "GaN Fast Chargers for Multi-Device Setups",
        detail:
          "A 100W 4-port USB-C PD GaN charger powers laptops, tablets, and phones simultaneously from a single compact adapter.",
      },
    ],
    relatedBlog: {
      slug: "anc-headphones-vs-earbuds-buying-guide",
      title: "ANC Headphones vs Earbuds: Choosing the Right Audio Companion",
    },
    relatedCategories: [
      { slug: "accessories", name: "Accessories" },
      { slug: "home-living", name: "Home & Living" },
    ],
  },
  "beauty-personal-care": {
    slug: "beauty-personal-care",
    metaTitle: "Beauty & Personal Care — Vitamin C Serum & Ceramides",
    metaDescription:
      "Shop Beauty & Personal Care at ShopVanta: stabilized 15% Vitamin C + Ferulic serum and fragrance-free 5-ceramide barrier cream for daily skincare routines.",
    guideHeading: "Skincare Buying Guide: Morning Brightening & Barrier Repair",
    guideIntro:
      "Effective skincare relies on stable, well-formulated active ingredients rather than complicated steps. Pair antioxidant protection in the morning with barrier-supporting ceramides at night for balanced hydration.",
    buyingTips: [
      {
        title: "Protect Active Vitamin C from Light",
        detail:
          "Stabilized 15% L-Ascorbic Acid with Ferulic Acid in amber glass helps preserve potency for daily morning radiance.",
      },
      {
        title: "Strengthen Skin with Bio-Identical Ceramides",
        detail:
          "Fragrance-free creams with ceramides, niacinamide, and squalane support sensitive skin without heaviness.",
      },
      {
        title: "Keep Your Routine Consistent",
        detail:
          "A simple cleanse, serum, moisturize, and SPF sequence delivers better results than layering harsh actives.",
      },
    ],
    relatedBlog: {
      slug: "smart-skincare-layering-morning-evening-routine",
      title: "Smart Skincare Layering: Morning vs Evening Routine Explained",
    },
    relatedCategories: [
      { slug: "womens-fashion", name: "Women's Fashion" },
      { slug: "home-living", name: "Home & Living" },
    ],
  },
  "home-living": {
    slug: "home-living",
    metaTitle: "Home & Living Online — LED Lamps & Stoneware Sets",
    metaDescription:
      "Shop Home & Living at ShopVanta: CRI 95+ dimmable architectural LED desk lamps and kiln-fired 12-piece matte stoneware dinner sets for calm modern spaces.",
    guideHeading: "Home & Living Buying Guide: Lighting & Tactile Tableware",
    guideIntro:
      "Small upgrades in lighting quality and everyday tableware noticeably improve how your home feels. Focus on high-CRI eye-comfort illumination for workspaces and lead-free kiln-fired ceramics built for daily meals.",
    buyingTips: [
      {
        title: "Check CRI Rating & Color Temperature",
        detail:
          "CRI 95+ LED desk lamps with stepless warm-to-daylight dimming reduce eye strain during reading and evening work.",
      },
      {
        title: "Choose Durable, Food-Safe Stoneware",
        detail:
          "Hand-glazed lead-free stoneware that is microwave, oven, and dishwasher safe stands up to everyday family dining.",
      },
      {
        title: "Balance Function with Minimalist Form",
        detail:
          "Matte finishes and weighted bases keep workspaces and dining tables uncluttered and timeless.",
      },
    ],
    relatedBlog: {
      slug: "minimalist-home-living-upgrades-transform-room",
      title: "5 Minimalist Home & Living Upgrades That Transform Any Room",
    },
    relatedCategories: [
      { slug: "electronics", name: "Electronics" },
      { slug: "beauty-personal-care", name: "Beauty & Personal Care" },
    ],
  },
  "shoes-footwear": {
    slug: "shoes-footwear",
    metaTitle: "Shoes & Footwear — Running Sneakers & Leather Loafers",
    metaDescription:
      "Shop Shoes & Footwear at ShopVanta: responsive dual-density running sneakers and handcrafted full-grain leather penny loafers built for all-day comfort.",
    guideHeading: "Footwear Buying Guide: Cushioning, Leather & All-Day Fit",
    guideIntro:
      "The right pair of shoes supports your stride whether you are logging daily miles or dressing for the office. Match breathable knit trainers for active movement with supple full-grain leather loafers for formal and smart-casual occasions.",
    buyingTips: [
      {
        title: "Midsole Cushioning & Breathable Uppers",
        detail:
          "Dual-density foam midsoles paired with engineered knit uppers absorb impact while keeping feet cool.",
      },
      {
        title: "Full-Grain Leather Construction",
        detail:
          "Hand-stitched Blake construction and orthotic insoles let leather loafers mold naturally to your foot shape.",
      },
      {
        title: "Outsole Grip for Daily Surfaces",
        detail:
          "High-abrasion carbon rubber outsoles deliver reliable traction on city pavements and indoor floors.",
      },
    ],
    relatedBlog: {
      slug: "build-versatile-capsule-wardrobe-work-weekends",
      title: "How to Build a Versatile Capsule Wardrobe for Work and Weekends",
    },
    relatedCategories: [
      { slug: "mens-fashion", name: "Men's Fashion" },
      { slug: "accessories", name: "Accessories" },
    ],
  },
  accessories: {
    slug: "accessories",
    metaTitle: "Accessories Online — Laptop Backpacks & Sunglasses",
    metaDescription:
      "Shop Accessories at ShopVanta: weatherproof 24L ballistic nylon laptop backpacks and UV400 polarized bio-acetate sunglasses for daily commute and travel.",
    guideHeading: "Accessories Buying Guide: Commute Carry & Polarized Eyewear",
    guideIntro:
      "Everyday accessories should protect your gear and hold up to daily travel. Look for weather-resistant materials, suspended laptop protection, and polarized UV400 optics for clear outdoor vision.",
    buyingTips: [
      {
        title: "Weatherproof Commuter Backpacks",
        detail:
          "Ballistic nylon, waterproof zippers, and a suspended 16-inch laptop sleeve keep electronics safe in unpredictable weather.",
      },
      {
        title: "True UV400 Polarized Lenses",
        detail:
          "Polarized TAC lenses cut harsh road and water glare while lightweight bio-acetate frames stay comfortable for hours.",
      },
      {
        title: "Smart Travel Organization",
        detail:
          "Luggage pass-through straps and quick-access magnetic pockets streamline airport and daily commutes.",
      },
    ],
    relatedBlog: {
      slug: "anc-headphones-vs-earbuds-buying-guide",
      title: "ANC Headphones vs Earbuds: Choosing the Right Audio Companion",
    },
    relatedCategories: [
      { slug: "electronics", name: "Electronics" },
      { slug: "mens-fashion", name: "Men's Fashion" },
    ],
  },
  "kids-collection": {
    slug: "kids-collection",
    metaTitle: "Kids Collection — Organic Cotton Sets & Sneakers",
    metaDescription:
      "Shop Kids Collection at ShopVanta: GOTS organic cotton knit pullover sets and lightweight easy-on canvas sneakers designed for active comfort and gentle care.",
    guideHeading: "Kids Collection Buying Guide: Gentle Fabrics & Play-Ready Footwear",
    guideIntro:
      "Kids' clothing and footwear need to feel soft on sensitive skin while standing up to active play and frequent washing. Prioritize certified organic cotton knits and flexible, wide-toe-box sneakers.",
    buyingTips: [
      {
        title: "Choose GOTS Organic Cotton",
        detail:
          "Pre-shrunk organic cotton knits stay soft after repeated machine washes and avoid harsh chemical finishes.",
      },
      {
        title: "Support Growing Feet",
        detail:
          "Wide toe boxes, lightweight breathable canvas, and flexible non-marking soles allow natural movement.",
      },
      {
        title: "Easy-On Everyday Convenience",
        detail:
          "Practical pullover sets and easy-on closures make mornings faster for both kids and parents.",
      },
    ],
    relatedBlog: {
      slug: "build-versatile-capsule-wardrobe-work-weekends",
      title: "How to Build a Versatile Capsule Wardrobe for Work and Weekends",
    },
    relatedCategories: [
      { slug: "shoes-footwear", name: "Shoes & Footwear" },
      { slug: "womens-fashion", name: "Women's Fashion" },
    ],
  },
};

export function getCategorySeoGuide(slug: string): CategorySeoGuide | null {
  return CATEGORY_SEO_GUIDES[slug] ?? null;
}
