/* ------------------------------------------------------------------ */
/*  Pazebook demo catalogue — one seed dataset used by every page.     */
/*  Demo data only: no real Pages, no real transactions.               */
/* ------------------------------------------------------------------ */

export type TrustTier = "Trusted" | "Verified" | "Basic" | "Unverified";

export interface NameChange {
  from: string;
  to: string;
  date: string;
}

export interface Review {
  author: string;
  rating: number; // 1..5
  date: string;
  product: string;
  text: string;
}

export interface SellerPage {
  slug: string;
  name: string;
  district: string;
  division: string;
  categories: string[];
  tier: TrustTier;
  trustScore: number; // 0..100
  ordersCompleted: number;
  rating: number; // average verified-order rating
  ratingCount: number;
  ratingDistribution: [number, number, number, number, number]; // % for 5,4,3,2,1 stars
  /* Trust Score components (0..100 each, disputeRate is % where lower is better) */
  scoreComponents: {
    identity: number;
    onTimeDelivery: number; // %
    disputeRate: number; // %
    responseTime: number; // score derived from avg response
    pageAge: number;
  };
  responseTimeLabel: string;
  onTimePct: number;
  disputeRatePct: number;
  createdDate: string;
  nameChanges: NameChange[];
  managerCountries: string[];
  merged: boolean;
  metaVerified: boolean;
  dbid: string | null;
  tradeLicenceChecked: string | null; // date or null
  codAvailable: boolean;
  protectedAvailable: boolean;
  scoreUpdated: string;
  reviews: Review[];
}

export interface Product {
  id: string;
  title: string;
  category: string;
  pageSlug: string;
  price: number; // BDT headline
  deliveryCharge: number; // BDT to Dhaka (demo default district)
  deliveryDays: string; // e.g. "1–2 days"
  deliverySpeed: number; // numeric days (max) for sorting
  rating: number;
  ordersCompleted: number;
  discountPct: number; // 0 = no offer
  codAvailable: boolean;
  protectedAvailable: boolean;
  condition: "New" | "Used";
  hue: number; // placeholder tile colour
  blurb: string;
}

export const taka = (n: number) => `৳${n.toLocaleString("en-IN")}`;
export const delivered = (p: Product) => p.price + p.deliveryCharge;

/* ------------------------------- Pages ------------------------------ */

export const pages: SellerPage[] = [
  {
    slug: "gadget-zone-bd",
    name: "Gadget Zone BD",
    district: "Dhaka",
    division: "Dhaka",
    categories: ["Electronics", "Mobile Accessories"],
    tier: "Trusted",
    trustScore: 92,
    ordersCompleted: 1284,
    rating: 4.8,
    ratingCount: 964,
    ratingDistribution: [86, 10, 3, 1, 0],
    scoreComponents: { identity: 100, onTimeDelivery: 96, disputeRate: 0.8, responseTime: 95, pageAge: 90 },
    responseTimeLabel: "~15 min",
    onTimePct: 96,
    disputeRatePct: 0.8,
    createdDate: "March 2019",
    nameChanges: [{ from: "Gadget Zone", to: "Gadget Zone BD", date: "June 2021" }],
    managerCountries: ["Bangladesh (4 people)"],
    merged: false,
    metaVerified: true,
    dbid: "DBID-2022-04817",
    tradeLicenceChecked: "12 Jan 2026",
    codAvailable: true,
    protectedAvailable: true,
    scoreUpdated: "20 Nov 2026",
    reviews: [
      { author: "Tanvir H.", rating: 5, date: "14 Nov 2026", product: "SoundPods Pro Wireless Earbuds", text: "Delivered in one day inside Dhaka. Paid through Protected Payment and released only after I checked the earbuds — exactly as promised." },
      { author: "Sharmin A.", rating: 5, date: "2 Nov 2026", product: "Anker-Style 65W GaN Charger", text: "Original product, sealed pack. Page replied within minutes when I asked about warranty." },
      { author: "Rifat K.", rating: 4, date: "21 Oct 2026", product: "SoundPods Pro Wireless Earbuds", text: "Good product. Delivery took 2 days instead of 1, but the tracking updates were honest." },
    ],
  },
  {
    slug: "rupayan-fashion",
    name: "Rupayan Fashion",
    district: "Dhaka",
    division: "Dhaka",
    categories: ["Fashion", "Clothing"],
    tier: "Verified",
    trustScore: 84,
    ordersCompleted: 642,
    rating: 4.6,
    ratingCount: 471,
    ratingDistribution: [74, 18, 5, 2, 1],
    scoreComponents: { identity: 100, onTimeDelivery: 91, disputeRate: 1.9, responseTime: 82, pageAge: 76 },
    responseTimeLabel: "~1 hour",
    onTimePct: 91,
    disputeRatePct: 1.9,
    createdDate: "August 2021",
    nameChanges: [],
    managerCountries: ["Bangladesh (2 people)"],
    merged: false,
    metaVerified: false,
    dbid: "DBID-2023-11930",
    tradeLicenceChecked: "28 Sep 2026",
    codAvailable: true,
    protectedAvailable: true,
    scoreUpdated: "18 Nov 2026",
    reviews: [
      { author: "Nusrat J.", rating: 5, date: "9 Nov 2026", product: "Premium Cotton Panjabi — Eid Collection", text: "Fabric quality matched the photos. Size exchange was handled without any argument." },
      { author: "Arif M.", rating: 4, date: "27 Oct 2026", product: "Handloom Cotton Saree — Jamdani Motif", text: "Beautiful saree, colours slightly deeper than the photo. Delivery to Chattogram took 3 days." },
    ],
  },
  {
    slug: "dhaka-grocery-hub",
    name: "Dhaka Grocery Hub",
    district: "Dhaka",
    division: "Dhaka",
    categories: ["Grocery", "Food"],
    tier: "Verified",
    trustScore: 81,
    ordersCompleted: 2130,
    rating: 4.5,
    ratingCount: 1502,
    ratingDistribution: [68, 22, 6, 3, 1],
    scoreComponents: { identity: 100, onTimeDelivery: 93, disputeRate: 2.4, responseTime: 78, pageAge: 70 },
    responseTimeLabel: "~40 min",
    onTimePct: 93,
    disputeRatePct: 2.4,
    createdDate: "January 2022",
    nameChanges: [{ from: "Dhaka Grocery", to: "Dhaka Grocery Hub", date: "May 2023" }],
    managerCountries: ["Bangladesh (3 people)"],
    merged: false,
    metaVerified: false,
    dbid: "DBID-2022-07264",
    tradeLicenceChecked: "03 Oct 2026",
    codAvailable: true,
    protectedAvailable: true,
    scoreUpdated: "19 Nov 2026",
    reviews: [
      { author: "Farhana R.", rating: 5, date: "16 Nov 2026", product: "Sundarban Natural Honey 500g", text: "Third order from this Page. Weight and packing were correct every time." },
      { author: "Imran S.", rating: 4, date: "30 Oct 2026", product: "Premium Dry Fruits Mix 1kg", text: "Fresh stock. One item was swapped for an equal-value alternative with a phone call first — appreciated." },
    ],
  },
  {
    slug: "chaya-handicrafts",
    name: "Chaya Handicrafts",
    district: "Chattogram",
    division: "Chattogram",
    categories: ["Handicrafts", "Home & Living"],
    tier: "Trusted",
    trustScore: 90,
    ordersCompleted: 486,
    rating: 4.9,
    ratingCount: 402,
    ratingDistribution: [90, 8, 2, 0, 0],
    scoreComponents: { identity: 100, onTimeDelivery: 94, disputeRate: 0.6, responseTime: 88, pageAge: 95 },
    responseTimeLabel: "~30 min",
    onTimePct: 94,
    disputeRatePct: 0.6,
    createdDate: "November 2018",
    nameChanges: [],
    managerCountries: ["Bangladesh (2 people)"],
    merged: false,
    metaVerified: true,
    dbid: "DBID-2022-03155",
    tradeLicenceChecked: "19 Aug 2026",
    codAvailable: true,
    protectedAvailable: true,
    scoreUpdated: "17 Nov 2026",
    reviews: [
      { author: "Priya D.", rating: 5, date: "11 Nov 2026", product: "Handwoven Jute Tote Bag", text: "Stitching is excellent and it looks better in person. Packed with real care." },
      { author: "Mahmudul H.", rating: 5, date: "25 Oct 2026", product: "Bamboo Table Lamp — Handmade", text: "Bought as a gift. The Page sent a photo of my exact lamp before dispatch." },
    ],
  },
  {
    slug: "mobile-bazar-bd",
    name: "Mobile Bazar BD",
    district: "Gazipur",
    division: "Dhaka",
    categories: ["Electronics", "Phones"],
    tier: "Verified",
    trustScore: 78,
    ordersCompleted: 358,
    rating: 4.4,
    ratingCount: 246,
    ratingDistribution: [62, 24, 9, 3, 2],
    scoreComponents: { identity: 100, onTimeDelivery: 88, disputeRate: 2.8, responseTime: 74, pageAge: 64 },
    responseTimeLabel: "~2 hours",
    onTimePct: 88,
    disputeRatePct: 2.8,
    createdDate: "February 2023",
    nameChanges: [{ from: "Mobile Bazar", to: "Mobile Bazar BD", date: "October 2023" }],
    managerCountries: ["Bangladesh (3 people)"],
    merged: false,
    metaVerified: false,
    dbid: "DBID-2024-20187",
    tradeLicenceChecked: "11 Nov 2026",
    codAvailable: true,
    protectedAvailable: true,
    scoreUpdated: "15 Nov 2026",
    reviews: [
      { author: "Sakib R.", rating: 5, date: "6 Nov 2026", product: "Redmi Note 13 (8GB / 256GB)", text: "Sealed box, IMEI matched the invoice. Protected Payment made me comfortable paying in advance." },
      { author: "Hasan M.", rating: 3, date: "19 Oct 2026", product: "Redmi Note 13 (8GB / 256GB)", text: "Phone is genuine but delivery took 4 days to Khulna. Page should state outside-Dhaka time more clearly." },
    ],
  },
  {
    slug: "sylhet-tea-spice",
    name: "Sylhet Tea & Spice",
    district: "Sylhet",
    division: "Sylhet",
    categories: ["Grocery", "Food"],
    tier: "Basic",
    trustScore: 63,
    ordersCompleted: 129,
    rating: 4.3,
    ratingCount: 88,
    ratingDistribution: [58, 26, 10, 4, 2],
    scoreComponents: { identity: 40, onTimeDelivery: 85, disputeRate: 3.1, responseTime: 66, pageAge: 58 },
    responseTimeLabel: "~3 hours",
    onTimePct: 85,
    disputeRatePct: 3.1,
    createdDate: "July 2023",
    nameChanges: [],
    managerCountries: ["Bangladesh (1 person)"],
    merged: false,
    metaVerified: false,
    dbid: null,
    tradeLicenceChecked: null,
    codAvailable: true,
    protectedAvailable: false,
    scoreUpdated: "12 Nov 2026",
    reviews: [
      { author: "Rumana K.", rating: 4, date: "3 Nov 2026", product: "Sylhet Orthodox Black Tea 500g", text: "Fresh, strong flavour. COD only on this Page, so I kept the order small." },
    ],
  },
  {
    slug: "rangpur-fresh-foods",
    name: "Rangpur Fresh Foods",
    district: "Rangpur",
    division: "Rangpur",
    categories: ["Grocery", "Food"],
    tier: "Basic",
    trustScore: 58,
    ordersCompleted: 74,
    rating: 4.1,
    ratingCount: 51,
    ratingDistribution: [50, 30, 12, 5, 3],
    scoreComponents: { identity: 40, onTimeDelivery: 82, disputeRate: 4.2, responseTime: 55, pageAge: 48 },
    responseTimeLabel: "~5 hours",
    onTimePct: 82,
    disputeRatePct: 4.2,
    createdDate: "April 2024",
    nameChanges: [{ from: "Rangpur Foods", to: "Rangpur Fresh Foods", date: "January 2025" }],
    managerCountries: ["Bangladesh (2 people)"],
    merged: false,
    metaVerified: false,
    dbid: null,
    tradeLicenceChecked: null,
    codAvailable: true,
    protectedAvailable: false,
    scoreUpdated: "10 Nov 2026",
    reviews: [
      { author: "Delwar H.", rating: 4, date: "28 Oct 2026", product: "Dinajpur Kataribhog Rice 10kg", text: "Good rice, genuine Kataribhog. Delivery was a day late but they informed me." },
    ],
  },
  {
    slug: "stylekroy",
    name: "StyleKroy",
    district: "Khulna",
    division: "Khulna",
    categories: ["Fashion", "Beauty"],
    tier: "Unverified",
    trustScore: 41,
    ordersCompleted: 23,
    rating: 3.9,
    ratingCount: 14,
    ratingDistribution: [42, 21, 14, 7, 16],
    scoreComponents: { identity: 0, onTimeDelivery: 76, disputeRate: 6.5, responseTime: 48, pageAge: 22 },
    responseTimeLabel: "~8 hours",
    onTimePct: 76,
    disputeRatePct: 6.5,
    createdDate: "September 2025",
    nameChanges: [
      { from: "Khulna Online Shop", to: "StyleKroy", date: "February 2026" },
      { from: "StyleKroy Fashion", to: "StyleKroy", date: "August 2026" },
    ],
    managerCountries: ["Bangladesh (1 person)", "Malaysia (1 person)"],
    merged: false,
    metaVerified: false,
    dbid: null,
    tradeLicenceChecked: null,
    codAvailable: true,
    protectedAvailable: false,
    scoreUpdated: "8 Nov 2026",
    reviews: [
      { author: "Mim A.", rating: 3, date: "20 Oct 2026", product: "Korean Glass-Skin Face Serum 30ml", text: "Product arrived, but the Page is new and identity is not verified yet — I would not prepay here without Protected Payment." },
    ],
  },
];

/* ----------------------------- Products ----------------------------- */

export const products: Product[] = [
  { id: "earbuds-soundpods", title: "SoundPods Pro Wireless Earbuds — ANC, 36h Case", category: "Electronics", pageSlug: "gadget-zone-bd", price: 1850, deliveryCharge: 60, deliveryDays: "1–2 days", deliverySpeed: 2, rating: 4.8, ordersCompleted: 412, discountPct: 15, codAvailable: true, protectedAvailable: true, condition: "New", hue: 210, blurb: "Active noise cancellation, Bluetooth 5.3, 36-hour charging case, 1-year service warranty." },
  { id: "charger-gan-65w", title: "65W GaN Fast Charger — USB-C PD, Dual Port", category: "Electronics", pageSlug: "gadget-zone-bd", price: 1290, deliveryCharge: 60, deliveryDays: "1–2 days", deliverySpeed: 2, rating: 4.7, ordersCompleted: 268, discountPct: 0, codAvailable: true, protectedAvailable: true, condition: "New", hue: 200, blurb: "Charges a laptop and phone together. Foldable pins, surge protection." },
  { id: "redmi-note-13", title: "Redmi Note 13 (8GB RAM / 256GB) — Official", category: "Phones", pageSlug: "mobile-bazar-bd", price: 22999, deliveryCharge: 120, deliveryDays: "2–4 days", deliverySpeed: 4, rating: 4.4, ordersCompleted: 187, discountPct: 6, codAvailable: true, protectedAvailable: true, condition: "New", hue: 230, blurb: "Sealed box with official warranty. IMEI verified on invoice before dispatch." },
  { id: "phone-case-redmi", title: "Redmi Note 13 Shockproof Case — Clear", category: "Mobile Accessories", pageSlug: "mobile-bazar-bd", price: 350, deliveryCharge: 60, deliveryDays: "2–3 days", deliverySpeed: 3, rating: 4.2, ordersCompleted: 96, discountPct: 0, codAvailable: true, protectedAvailable: true, condition: "New", hue: 220, blurb: "Military-grade drop protection, raised camera lip." },
  { id: "panjabi-cotton", title: "Premium Cotton Panjabi — Eid Collection", category: "Fashion", pageSlug: "rupayan-fashion", price: 1650, deliveryCharge: 80, deliveryDays: "2–3 days", deliverySpeed: 3, rating: 4.6, ordersCompleted: 233, discountPct: 20, codAvailable: true, protectedAvailable: true, condition: "New", hue: 150, blurb: "Breathable premium cotton, sizes 38–46. Easy size exchange within 7 days." },
  { id: "saree-jamdani", title: "Handloom Cotton Saree — Jamdani Motif", category: "Fashion", pageSlug: "rupayan-fashion", price: 2450, deliveryCharge: 80, deliveryDays: "2–3 days", deliverySpeed: 3, rating: 4.7, ordersCompleted: 158, discountPct: 0, codAvailable: true, protectedAvailable: true, condition: "New", hue: 340, blurb: "Woven by Narayanganj handloom weavers. Blouse piece included." },
  { id: "honey-sundarban", title: "Sundarban Natural Honey 500g — Raw & Unprocessed", category: "Grocery", pageSlug: "dhaka-grocery-hub", price: 650, deliveryCharge: 60, deliveryDays: "1–2 days", deliverySpeed: 2, rating: 4.6, ordersCompleted: 521, discountPct: 10, codAvailable: true, protectedAvailable: true, condition: "New", hue: 40, blurb: "Collected by Mowali honey hunters. Lab-tested batch, report available on request." },
  { id: "dry-fruits-mix", title: "Premium Dry Fruits Mix 1kg — Almond, Cashew, Raisin", category: "Grocery", pageSlug: "dhaka-grocery-hub", price: 1150, deliveryCharge: 60, deliveryDays: "1–2 days", deliverySpeed: 2, rating: 4.5, ordersCompleted: 344, discountPct: 0, codAvailable: true, protectedAvailable: true, condition: "New", hue: 30, blurb: "Vacuum-sealed for freshness. No added sugar or colour." },
  { id: "tea-sylhet", title: "Sylhet Orthodox Black Tea 500g — Garden Fresh", category: "Grocery", pageSlug: "sylhet-tea-spice", price: 480, deliveryCharge: 110, deliveryDays: "3–5 days", deliverySpeed: 5, rating: 4.3, ordersCompleted: 87, discountPct: 0, codAvailable: true, protectedAvailable: false, condition: "New", hue: 90, blurb: "Whole-leaf orthodox tea from Sylhet gardens. COD available." },
  { id: "rice-kataribhog", title: "Dinajpur Kataribhog Rice 10kg — Aromatic", category: "Grocery", pageSlug: "rangpur-fresh-foods", price: 980, deliveryCharge: 130, deliveryDays: "3–5 days", deliverySpeed: 5, rating: 4.1, ordersCompleted: 52, discountPct: 5, codAvailable: true, protectedAvailable: false, condition: "New", hue: 55, blurb: "Genuine Kataribhog from Dinajpur mills. COD available." },
  { id: "jute-tote", title: "Handwoven Jute Tote Bag — Natural Fibre", category: "Handicrafts", pageSlug: "chaya-handicrafts", price: 550, deliveryCharge: 90, deliveryDays: "2–4 days", deliverySpeed: 4, rating: 4.9, ordersCompleted: 176, discountPct: 0, codAvailable: true, protectedAvailable: true, condition: "New", hue: 45, blurb: "Handwoven by Chattogram artisans. Reinforced handles, inner pocket." },
  { id: "bamboo-lamp", title: "Bamboo Table Lamp — Handmade, Warm Light", category: "Home & Living", pageSlug: "chaya-handicrafts", price: 1350, deliveryCharge: 90, deliveryDays: "2–4 days", deliverySpeed: 4, rating: 4.9, ordersCompleted: 121, discountPct: 12, codAvailable: true, protectedAvailable: true, condition: "New", hue: 35, blurb: "Each lamp is made to order; the Page sends a photo of your lamp before dispatch." },
  { id: "blender-kitchen", title: "3-in-1 Kitchen Blender 550W — Grinder & Juicer", category: "Home & Living", pageSlug: "gadget-zone-bd", price: 2750, deliveryCharge: 100, deliveryDays: "1–3 days", deliverySpeed: 3, rating: 4.5, ordersCompleted: 143, discountPct: 8, codAvailable: true, protectedAvailable: true, condition: "New", hue: 180, blurb: "550W copper motor, 3 stainless jars, 2-year service warranty." },
  { id: "running-shoes", title: "Men's Running Shoes — Lightweight Mesh", category: "Fashion", pageSlug: "stylekroy", price: 1490, deliveryCharge: 100, deliveryDays: "3–5 days", deliverySpeed: 5, rating: 3.9, ordersCompleted: 31, discountPct: 25, codAvailable: true, protectedAvailable: false, condition: "New", hue: 260, blurb: "Sizes 39–44. COD available nationwide." },
  { id: "face-serum", title: "Korean Glass-Skin Face Serum 30ml", category: "Beauty", pageSlug: "stylekroy", price: 890, deliveryCharge: 100, deliveryDays: "3–5 days", deliverySpeed: 5, rating: 3.8, ordersCompleted: 19, discountPct: 0, codAvailable: true, protectedAvailable: false, condition: "New", hue: 300, blurb: "Niacinamide + hyaluronic acid. Check expiry date on delivery." },
  { id: "leather-wallet", title: "Genuine Leather Wallet — Handcrafted", category: "Fashion", pageSlug: "chaya-handicrafts", price: 950, deliveryCharge: 90, deliveryDays: "2–4 days", deliverySpeed: 4, rating: 4.8, ordersCompleted: 98, discountPct: 0, codAvailable: true, protectedAvailable: true, condition: "New", hue: 25, blurb: "Full-grain leather, hand-stitched. Develops a rich patina with use." },
];

/* ------------------------------ Helpers ----------------------------- */

export const pageBySlug = (slug: string) => pages.find((p) => p.slug === slug);
export const productById = (id: string) => products.find((p) => p.id === id);
export const productsOfPage = (slug: string) => products.filter((p) => p.pageSlug === slug);
export const categories = Array.from(new Set(products.map((p) => p.category))).sort();
export const districts = Array.from(new Set(pages.map((p) => p.district))).sort();

export const tierRank: Record<TrustTier, number> = { Trusted: 3, Verified: 2, Basic: 1, Unverified: 0 };
