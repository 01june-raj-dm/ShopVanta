-- ShopVanta Seed Data: 8 Categories, Multi-Category Products, Blog Posts & Initial Reviews
-- Safe to run multiple times (idempotent ON CONFLICT clauses).

insert into public.categories (name, slug, description, image_url, display_order)
values
  (
    'Men''s Fashion',
    'mens-fashion',
    'Tailored essentials, elevated streetwear, breathable linens, and modern outerwear crafted for everyday confidence.',
    '/images/categories/mens-fashion.jpg',
    1
  ),
  (
    'Women''s Fashion',
    'womens-fashion',
    'Effortless silhouettes, contemporary dresses, structured blazers, and versatile wardrobe staples.',
    '/images/categories/womens-fashion.jpg',
    2
  ),
  (
    'Electronics',
    'electronics',
    'Precision audio, smart wearables, GaN fast chargers, and productivity tech engineered for seamless living.',
    '/images/categories/electronics.jpg',
    3
  ),
  (
    'Beauty & Personal Care',
    'beauty-personal-care',
    'Dermatologist-tested serums, botanical cleansers, grooming kits, and clean daily skincare rituals.',
    '/images/categories/beauty-personal-care.jpg',
    4
  ),
  (
    'Home & Living',
    'home-living',
    'Minimalist ceramic tableware, architectural lamps, organic bedding, and smart home accents.',
    '/images/categories/home-living.jpg',
    5
  ),
  (
    'Shoes & Footwear',
    'shoes-footwear',
    'Cushioned running sneakers, handcrafted leather loafers, and all-terrain everyday footwear.',
    '/images/categories/shoes-footwear.jpg',
    6
  ),
  (
    'Accessories',
    'accessories',
    'Full-grain leather wallets, polarized sunglasses, minimalist watches, and travel backpacks.',
    '/images/categories/accessories.jpg',
    7
  ),
  (
    'Kids Collection',
    'kids-collection',
    'Soft organic cotton outfits, durable play-ready sneakers, and educational essentials for growing explorers.',
    '/images/categories/kids-collection.jpg',
    8
  )
on conflict (slug) do update
  set name = excluded.name,
      description = excluded.description,
      image_url = excluded.image_url,
      display_order = excluded.display_order;

with cat as (
  select id, slug from public.categories
)
insert into public.products (
  name, slug, sku, short_description, description,
  regular_price, discount_price, category_id, images, stock_quantity,
  is_featured, is_trending, is_bestseller, is_new_arrival, is_active,
  meta_title, meta_description
)
values
  (
    'VantaApex Tailored Merino Overshirt',
    'vantaapex-tailored-merino-overshirt',
    'SV-MF-001',
    'Breathable brushed merino-cotton overshirt with concealed placket.',
    'Designed for effortless layering across seasons, the VantaApex Tailored Merino Overshirt blends ultra-fine merino wool with organic combed cotton. Features matte horn buttons, reinforced twin chest pockets, and a clean architectural drape.',
    3999.00, 2999.00,
    (select id from cat where slug = 'mens-fashion'),
    array['/images/products/mens-overshirt-1.jpg', '/images/categories/mens-fashion.jpg'],
    34, true, true, true, false, true,
    'VantaApex Tailored Merino Overshirt | ShopVanta',
    'Shop the VantaApex Tailored Merino Overshirt in breathable brushed cotton-merino blend.'
  ),
  (
    'Obsidian Selvedge Stretch Chinos',
    'obsidian-selvedge-stretch-chinos',
    'SV-MF-002',
    'Tapered smart-casual chinos with 4-way comfort stretch.',
    'Cut with a modern tailored taper, our Obsidian Selvedge Stretch Chinos transition seamlessly from desk to dinner. Built with breathable 280gsm twill and a hidden zip security pocket.',
    2799.00, 2199.00,
    (select id from cat where slug = 'mens-fashion'),
    array['/images/products/mens-chinos-1.jpg', '/images/blog/capsule-wardrobe.jpg'],
    48, false, true, false, true, true,
    'Obsidian Selvedge Stretch Chinos | ShopVanta',
    'Tailored 4-way stretch men''s chinos for smart everyday wear.'
  ),
  (
    'Sienna Belted Linen Midi Dress',
    'sienna-belted-linen-midi-dress',
    'SV-WF-001',
    'European flax linen midi dress with sculpted waist tie.',
    'Crafted from pre-washed European flax linen, the Sienna Belted Linen Midi Dress offers airy comfort and timeless poise. Finished with deep side pockets, mother-of-pearl buttons, and an adjustable sash belt.',
    4499.00, 3499.00,
    (select id from cat where slug = 'womens-fashion'),
    array['/images/products/womens-dress-1.jpg', '/images/categories/womens-fashion.jpg'],
    27, true, true, true, false, true,
    'Sienna Belted Linen Midi Dress | ShopVanta',
    'Breathable European flax linen midi dress with sculpted waist belt.'
  ),
  (
    'Atelier Double-Breasted Wool Blazer',
    'atelier-double-breasted-wool-blazer',
    'SV-WF-002',
    'Structured ivory-lined blazer with peak lapels.',
    'Tailored to sharpen any silhouette, the Atelier Double-Breasted Blazer features wrinkle-resistant suiting fabric, smooth satin lining, and crisp orange-piped interior detailing.',
    5999.00, 4799.00,
    (select id from cat where slug = 'womens-fashion'),
    array['/images/products/womens-blazer-1.jpg', '/images/blog/capsule-wardrobe.jpg'],
    19, true, false, false, true, true,
    'Atelier Double-Breasted Wool Blazer | ShopVanta',
    'Structured women''s double-breasted blazer for work and evening styling.'
  ),
  (
    'VantaSound ANC Studio Headphones',
    'vantasound-anc-studio-headphones',
    'SV-EL-001',
    '45dB hybrid active noise cancellation with 50-hour battery.',
    'Engineered with 40mm custom titanium drivers, spatial audio calibration, and memory-foam protein leather earcups. Switch effortlessly between dual-device Bluetooth 5.4 and lossless USB-C wired playback.',
    12999.00, 8999.00,
    (select id from cat where slug = 'electronics'),
    array['/images/products/electronics-headphones-1.jpg', '/images/blog/audio-buying-guide.jpg'],
    42, true, true, true, false, true,
    'VantaSound ANC Studio Headphones | ShopVanta',
    'Wireless hybrid ANC studio headphones with 50-hour battery and lossless USB-C audio.'
  ),
  (
    'PulseWatch AMOLED Smart Titanium',
    'pulsewatch-amoled-smart-titanium',
    'SV-EL-002',
    '1.43-inch sapphire AMOLED smartwatch with dual-band GPS.',
    'Track workouts, sleep recovery, SpO2, and Bluetooth calls from an aerospace-grade titanium bezel. Rated 5ATM waterproof with 14 days of real-world battery endurance.',
    9999.00, 7499.00,
    (select id from cat where slug = 'electronics'),
    array['/images/products/electronics-watch-1.jpg', '/images/hero-showcase.jpg'],
    30, true, true, false, true, true,
    'PulseWatch AMOLED Smart Titanium | ShopVanta',
    'Titanium sapphire AMOLED smartwatch with GPS and 14-day battery.'
  ),
  (
    'VoltCore 100W GaN Fast Charger',
    'voltcore-100w-gan-fast-charger',
    'SV-EL-003',
    '4-port USB-C PD 3.0 & USB-A compact GaN travel adapter.',
    'Power your laptop, tablet, and smartphone simultaneously from one pocket-sized GaN III power brick with active thermal monitoring.',
    3499.00, 2499.00,
    (select id from cat where slug = 'electronics'),
    array['/images/products/electronics-charger-1.jpg', '/images/categories/electronics.jpg'],
    65, false, false, true, true, true,
    'VoltCore 100W GaN Fast Charger | ShopVanta',
    'Compact 100W 4-port GaN USB-C PD fast charger for laptops and phones.'
  ),
  (
    'LumiGlow Vitamin C 15% + Ferulic Serum',
    'lumiglow-vitamin-c-ferulic-serum',
    'SV-BP-001',
    'Stabilized brightening serum for radiance and even skin tone.',
    'Formulated with 15% L-Ascorbic Acid, Vitamin E, and Ferulic Acid in a light-blocking amber dropper bottle to visibly boost glow and defend against daily oxidative stress.',
    1499.00, 1099.00,
    (select id from cat where slug = 'beauty-personal-care'),
    array['/images/products/beauty-serum-1.jpg', '/images/blog/skincare-routine.jpg'],
    85, true, true, true, false, true,
    'LumiGlow Vitamin C 15% + Ferulic Serum | ShopVanta',
    'Dermatologist-tested Vitamin C brightening serum for daily skincare.'
  ),
  (
    'PureBotanics Ceramide Barrier Cream',
    'purebotanics-ceramide-barrier-cream',
    'SV-BP-002',
    '72-hour deep hydration with 5 bio-identical ceramides.',
    'Fragrance-free restorative moisturizer enriched with squalane, niacinamide, and five essential ceramides to calm and fortify sensitive skin barriers.',
    1199.00, 899.00,
    (select id from cat where slug = 'beauty-personal-care'),
    array['/images/products/beauty-cream-1.jpg', '/images/categories/beauty-personal-care.jpg'],
    72, false, true, false, true, true,
    'PureBotanics Ceramide Barrier Cream | ShopVanta',
    'Deep-hydration fragrance-free ceramide moisturizer for all skin types.'
  ),
  (
    'NordicArc Matte Desk & Reading Lamp',
    'nordicarc-matte-desk-reading-lamp',
    'SV-HL-001',
    'Stepless warm-to-daylight dimmable LED architectural lamp.',
    'Precision-milled aluminum housing in matte obsidian black with a weighted base, touch brightness slider, and CRI 95+ eye-comfort illumination.',
    4299.00, 3299.00,
    (select id from cat where slug = 'home-living'),
    array['/images/products/home-lamp-1.jpg', '/images/blog/home-living-upgrades.jpg'],
    28, true, false, true, false, true,
    'NordicArc Matte Desk & Reading Lamp | ShopVanta',
    'Architectural dimmable LED desk lamp with CRI 95+ eye-comfort lighting.'
  ),
  (
    'Kanso Stoneware 12-Piece Dinner Set',
    'kanso-stoneware-12-piece-dinner-set',
    'SV-HL-002',
    'Kiln-fired matte white & terracotta rim ceramic tableware.',
    'Hand-glazed lead-free stoneware featuring 4 dinner plates, 4 salad plates, and 4 deep pasta bowls. Dishwasher, microwave, and oven safe.',
    5499.00, 4199.00,
    (select id from cat where slug = 'home-living'),
    array['/images/products/home-stoneware-1.jpg', '/images/categories/home-living.jpg'],
    22, false, true, false, true, true,
    'Kanso Stoneware 12-Piece Dinner Set | ShopVanta',
    'Kiln-fired matte stoneware 12-piece dinnerware collection.'
  ),
  (
    'AeroStride Carbon Cloud Runners',
    'aerostride-carbon-cloud-runners',
    'SV-SF-001',
    'Responsive dual-density foam running & training sneakers.',
    'Built with an engineered knit upper, nitrogen-infused midsole cushioning, and high-abrasion carbon rubber outsole for effortless daily miles and city comfort.',
    5499.00, 3999.00,
    (select id from cat where slug = 'shoes-footwear'),
    array['/images/products/shoes-runners-1.jpg', '/images/categories/shoes-footwear.jpg'],
    40, true, true, true, false, true,
    'AeroStride Carbon Cloud Runners | ShopVanta',
    'Lightweight cushioned running sneakers with breathable knit upper.'
  ),
  (
    'Verona Handcrafted Leather Loafers',
    'verona-handcrafted-leather-loafers',
    'SV-SF-002',
    'Supple full-grain penny loafers with cushioned orthotic insole.',
    'Hand-stitched Blake construction using ethically tanned full-grain leather that molds naturally to your foot for boardroom or weekend refinement.',
    4999.00, 3899.00,
    (select id from cat where slug = 'shoes-footwear'),
    array['/images/products/shoes-loafers-1.jpg', '/images/categories/shoes-footwear.jpg'],
    24, false, false, true, true, true,
    'Verona Handcrafted Leather Loafers | ShopVanta',
    'Classic handcrafted full-grain leather penny loafers.'
  ),
  (
    'NomadPro 24L Weatherproof Laptop Pack',
    'nomadpro-24l-weatherproof-laptop-pack',
    'SV-AC-001',
    'Ballistic nylon commuter backpack with 16-inch suspended sleeve.',
    'Organized with magnetic quick-access pockets, waterproof YKK zippers, luggage pass-through strap, and breathable contoured back padding.',
    3999.00, 2999.00,
    (select id from cat where slug = 'accessories'),
    array['/images/products/accessories-backpack-1.jpg', '/images/categories/accessories.jpg'],
    55, true, true, true, false, true,
    'NomadPro 24L Weatherproof Laptop Pack | ShopVanta',
    'Weatherproof 24L commuter & travel laptop backpack.'
  ),
  (
    'Helios Polarized Acetate Sunglasses',
    'helios-polarized-acetate-sunglasses',
    'SV-AC-002',
    'UV400 polarized Japanese TAC lenses in Italian bio-acetate.',
    'Scratch-resistant anti-glare polarized optics set in lightweight hand-polished frames with spring hinges and hard travel case.',
    2199.00, 1599.00,
    (select id from cat where slug = 'accessories'),
    array['/images/products/accessories-sunglasses-1.jpg', '/images/categories/accessories.jpg'],
    60, false, true, false, true, true,
    'Helios Polarized Acetate Sunglasses | ShopVanta',
    'UV400 polarized sunglasses crafted from hand-polished bio-acetate.'
  ),
  (
    'LittleExplorer Organic Knit Pullover Set',
    'littleexplorer-organic-hoodie-jogger-set',
    'SV-KC-001',
    '100% GOTS organic cotton knit play set for kids.',
    'Ultra-soft, pre-shrunk organic cotton knit gentle on sensitive skin, reinforced for active play and easy machine washing.',
    1999.00, 1499.00,
    (select id from cat where slug = 'kids-collection'),
    array['/images/products/kids-set-1.jpg', '/images/categories/kids-collection.jpg'],
    52, true, false, true, true, true,
    'LittleExplorer Organic Knit Pullover Set | ShopVanta',
    'Organic cotton knit 2-piece kids outfit.'
  ),
  (
    'JuniorDash Canvas Cloud Sneakers',
    'juniordash-velcro-cloud-sneakers',
    'SV-KC-002',
    'Easy-on lightweight kids canvas sneakers with flex sole.',
    'Designed for growing feet with wide toe boxes, machine-washable breathable canvas, and non-marking grip soles.',
    1799.00, 1349.00,
    (select id from cat where slug = 'kids-collection'),
    array['/images/products/kids-shoes-1.jpg', '/images/categories/kids-collection.jpg'],
    38, false, true, false, true, true,
    'JuniorDash Velcro Cloud Sneakers | ShopVanta',
    'Lightweight breathable velcro strap sneakers for kids.'
  )
on conflict (slug) do update
  set name = excluded.name,
      short_description = excluded.short_description,
      description = excluded.description,
      regular_price = excluded.regular_price,
      discount_price = excluded.discount_price,
      category_id = excluded.category_id,
      images = excluded.images,
      is_featured = excluded.is_featured,
      is_trending = excluded.is_trending,
      is_bestseller = excluded.is_bestseller,
      is_new_arrival = excluded.is_new_arrival,
      is_active = excluded.is_active;

-- Seed initial verified reviews so product pages look realistic out of the box
insert into public.product_reviews (product_id, author_name, rating, title, comment, is_verified_purchase)
select p.id, r.author_name, r.rating, r.title, r.comment, true
from public.products p
cross join lateral (
  values
    ('Aarav Mehta', 5, 'Exceeded expectations on build & finish', 'Arrived neatly packed in 2 days. Quality feels genuinely premium and true to description.'),
    ('Priya Nair', 5, 'Worth every rupee', 'Super comfortable, great detailing, and smooth checkout experience on ShopVanta.'),
    ('Rohan Kapoor', 4, 'Great daily essential', 'Solid performance and clean design. Would happily recommend to friends and family.')
) as r(author_name, rating, title, comment)
where not exists (
  select 1 from public.product_reviews pr where pr.product_id = p.id
);

-- Seed blog posts
insert into public.blog_posts (
  title, slug, excerpt, content, featured_image, image_alt,
  category, author_name, is_published, published_at, meta_title, meta_description
)
values
  (
    'How to Build a Versatile Capsule Wardrobe for Work and Weekends',
    'build-versatile-capsule-wardrobe-work-weekends',
    'Discover the 10 timeless pieces across men''s and women''s fashion that maximize outfit combinations while cutting clutter.',
    E'## Why a Capsule Wardrobe Works\n\nShopping smart starts with choosing fabrics and silhouettes that transition effortlessly across occasions. Instead of chasing fleeting micro-trends, anchoring your closet with breathable European linen, brushed merino overshirts, and tailored neutral trousers lets you create over 25 sharp outfits from just 10 core garments.\n\n### 1. Start with Three Core Neutrals\nStick to crisp white, obsidian black, and warm sand tones, then add a single accent color—like burnt orange—in accessories or footwear.\n\n### 2. Prioritize Natural Performance Fabrics\nLook for pre-washed flax linen, combed organic cotton, and merino blends that regulate temperature and retain shape after repeated washes.\n\n### 3. Elevate with Footwear & Carry\nSwapping structured leather loafers for cushioned cloud runners instantly shifts an outfit from boardroom polish to weekend ease.',
    '/images/blog/capsule-wardrobe.jpg',
    'Minimalist capsule wardrobe clothing arranged on rack',
    'Fashion',
    'Ananya Sharma',
    true,
    now() - interval '6 days',
    'How to Build a Versatile Capsule Wardrobe | ShopVanta Blog',
    'Learn how to curate a timeless 10-piece capsule wardrobe for work and weekends with ShopVanta.'
  ),
  (
    'ANC Headphones vs Earbuds: Choosing the Right Audio Companion in 2026',
    'anc-headphones-vs-earbuds-buying-guide',
    'From battery endurance and active noise cancellation to lossless USB-C listening, here is how to pick the ideal everyday audio gear.',
    E'## Finding Your Ideal Sound Profile\n\nWhether you commute daily, work in an open studio, or take long flights, active noise cancellation (ANC) has become essential for deep focus.\n\n### Over-Ear Studio Headphones\nOver-ear designs like the VantaSound ANC Studio Headphones deliver larger 40mm drivers, superior passive isolation, and up to 50 hours of playback per charge—making them unbeatable for flights and deep-work sessions.\n\n### Multi-Device Connectivity\nAlways verify Bluetooth 5.3+ multipoint pairing so your audio switches cleanly from laptop video calls to smartphone music.\n\n### Powering Everything Together\nPair your audio kit with a compact 100W GaN charger to top up your headphones, laptop, and smartwatch with a single travel brick.',
    '/images/blog/audio-buying-guide.jpg',
    'Black and orange studio ANC wireless headphones on desk',
    'Tech & Gadgets',
    'Vikram Rao',
    true,
    now() - interval '4 days',
    'ANC Headphones vs Earbuds Buying Guide | ShopVanta Blog',
    'Compare active noise cancellation, battery life, and comfort to pick the best audio gear.'
  ),
  (
    '5 Minimalist Home & Living Upgrades That Instantly Transform Any Room',
    'minimalist-home-living-upgrades-transform-room',
    'Warm CRI 95+ architectural lighting and tactile stoneware make small spaces feel calmer, brighter, and intentionally designed.',
    E'## Design Calm Into Your Everyday Space\n\nYou do not need a full renovation to refresh your home. Thoughtful lighting and honest natural materials deliver the highest visual impact per rupee.\n\n### Layered Lighting Matters\nSwap harsh overhead bulbs for dimmable warm-to-daylight desk and accent lamps with high color rendering (CRI 95+).\n\n### Tactile Dining Rituals\nKiln-fired matte stoneware brings restaurant-grade warmth to morning coffee and weeknight dinners alike.',
    '/images/blog/home-living-upgrades.jpg',
    'Minimalist architectural desk lamp and matte stoneware dining setup',
    'Home Living',
    'Meera Krishnan',
    true,
    now() - interval '2 days',
    '5 Minimalist Home & Living Upgrades | ShopVanta Blog',
    'Discover simple lighting and tableware upgrades that elevate modern home interiors.'
  ),
  (
    'Smart Skincare Layering: Morning vs Evening Routine Explained',
    'smart-skincare-layering-morning-evening-routine',
    'Maximize hydration and radiance by pairing stabilized Vitamin C in the morning with ceramide barrier repair at night.',
    E'## Simplicity Beats 10-Step Complexity\n\nDermatologists consistently emphasize consistency over complexity. A focused morning shield and evening repair routine delivers visible results without overwhelming your skin.\n\n### Morning: Brighten & Defend\nCleanse gently, apply 3–4 drops of stabilized 15% Vitamin C + Ferulic serum on dry skin, seal with lightweight moisturizer, and finish with broad-spectrum SPF.\n\n### Evening: Restore the Barrier\nAfter cleansing away the day, apply a five-ceramide barrier cream to lock in moisture overnight and wake up with calm, resilient skin.',
    '/images/blog/skincare-routine.jpg',
    'Vitamin C amber dropper bottle and ceramide moisturizer on clean surface',
    'Beauty',
    'Dr. Kavya Iyer',
    true,
    now() - interval '1 day',
    'Smart Skincare Layering Guide | ShopVanta Blog',
    'Learn how to layer Vitamin C serum and ceramide moisturizer for healthy glowing skin.'
  )
on conflict (slug) do update
  set title = excluded.title,
      excerpt = excluded.excerpt,
      content = excluded.content,
      featured_image = excluded.featured_image,
      category = excluded.category,
      is_published = excluded.is_published;
