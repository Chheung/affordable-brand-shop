import moment from "moment";
import { DataSource } from "typeorm";
import { Brand } from "~/app/entity/brand.entity";
import { Category } from "~/app/entity/category.entity";
import { Product } from "~/app/entity/product.entity";
import { ProductVariant } from "~/app/entity/product-variant.entity";
import { slugify } from "~/common/helper/slug";

const img = (id: string) =>
  `https://images.unsplash.com/${id}?w=1200&h=1500&fit=crop&q=80&auto=format`;

const BRANDS = [
  { name: "Basic Theory", description: "Everyday essentials, cut clean and priced fair." },
  { name: "Northline", description: "Outerwear and shirting built for city weather." },
  { name: "Field Day", description: "Easy sweats, graphic tees and caps for off-duty days." },
  { name: "Indigo Row", description: "Denim washed, worn-in and made to last." },
  { name: "Mara Studio", description: "Soft tailoring and relaxed pieces with a quiet edge." },
  { name: "Stride Lab", description: "Sneakers for running, skating and everything between." },
  { name: "Carry & Co.", description: "Bags that carry the day without the designer markup." },
  { name: "Solstice", description: "Sunglasses with UV400 lenses at everyday prices." },
  { name: "Halden", description: "Minimal watches with honest movements." },
];

const CATEGORIES = [
  { name: "T-Shirts", image: "photo-1562157873-818bc0726f68" },
  { name: "Shirts", image: "photo-1596755094514-f87e34085b2c" },
  { name: "Hoodies & Sweats", image: "photo-1556821840-3a63f95609a7" },
  { name: "Pants & Denim", image: "photo-1542272604-787c3835535d" },
  { name: "Outerwear", image: "photo-1544022613-e87ca75a784a" },
  { name: "Sneakers", image: "photo-1525966222134-fcfa99b8ae77" },
  { name: "Bags", image: "photo-1553062407-98eeb64c6a62" },
  { name: "Accessories", image: "photo-1572635196237-14b3f281503f" },
];

const APPAREL = ["XS", "S", "M", "L", "XL"];
const DENIM = ["28", "30", "32", "34", "36"];
const SHOES = ["39", "40", "41", "42", "43", "44"];
const ONE = ["One Size"];

type Seed = {
  name: string;
  brand: string;
  category: string;
  price: number;
  compare?: number;
  images: string[];
  sizes: string[];
  featured?: boolean;
  sold: number;
  age: number;
  description: string;
};

const PRODUCTS: Seed[] = [
  { name: "Essential Crew Tee — White", brand: "Basic Theory", category: "T-Shirts", price: 9.9, compare: 14.9, images: ["photo-1521572163474-6864f9cf17ab"], sizes: APPAREL, featured: true, sold: 412, age: 40, description: "The tee you reach for first. 180gsm combed cotton, a clean crew neck that holds its shape, and a regular fit that works on its own or layered.\n\n• 100% combed cotton\n• Regular fit — true to size\n• Machine wash cold" },
  { name: "Heavyweight Logo Tee — Black", brand: "Basic Theory", category: "T-Shirts", price: 12.5, images: ["photo-1618354691373-d851c5c3a990"], sizes: APPAREL, sold: 238, age: 33, description: "A dense 240gsm cotton tee with a small chest emblem. Slightly boxy, dropped shoulders, built to get better with every wash.\n\n• 100% cotton, 240gsm\n• Relaxed, boxy fit\n• Pre-shrunk" },
  { name: "Lucky Cat Graphic Tee", brand: "Field Day", category: "T-Shirts", price: 13.9, compare: 19.9, images: ["photo-1576566588028-4147f3842f27"], sizes: APPAREL, featured: true, sold: 167, age: 6, description: "Bold screen-printed graphic on a natural cream tee. Soft hand-feel ink that won't crack.\n\n• 100% cotton\n• Regular fit\n• Screen printed front" },
  { name: "Script Print Tee — Black", brand: "Basic Theory", category: "T-Shirts", price: 11.9, images: ["photo-1583743814966-8936f5b7be1a"], sizes: APPAREL, sold: 96, age: 12, description: "Understated chest script on a classic black tee. Easy to wear, easy to style.\n\n• 100% cotton\n• Regular fit" },
  { name: "Peace Bones Graphic Tee", brand: "Field Day", category: "T-Shirts", price: 12.9, compare: 18, images: ["photo-1503341504253-dff4815485f1"], sizes: APPAREL, sold: 143, age: 9, description: "A playful skeleton-hand graphic on a heavyweight black tee.\n\n• 100% cotton\n• Regular fit\n• Screen printed front" },
  { name: "Relaxed Contrast Tee — Black", brand: "Basic Theory", category: "T-Shirts", price: 10.9, images: ["photo-1622519407650-3df9883f76a5"], sizes: APPAREL, sold: 81, age: 3, description: "Relaxed tee with tonal contrast stitching along the shoulders.\n\n• Cotton blend\n• Relaxed fit" },
  { name: "Everyday Tee 3-Pack", brand: "Basic Theory", category: "T-Shirts", price: 24.9, compare: 36, images: ["photo-1562157873-818bc0726f68"], sizes: APPAREL, featured: true, sold: 305, age: 25, description: "Three essential tees in rotating colours. The best value in the store.\n\n• 3 × 100% cotton tees\n• Regular fit\n• Colours may vary" },
  { name: "Plaid Flannel Overshirt", brand: "Northline", category: "Shirts", price: 21.9, compare: 32, images: ["photo-1607345366928-199ea26cfe3e"], sizes: APPAREL, sold: 122, age: 14, description: "Brushed cotton flannel in a warm plaid. Wear it buttoned or open over a tee.\n\n• 100% brushed cotton\n• Relaxed fit\n• Two chest pockets" },
  { name: "Printed Chambray Shirt", brand: "Mara Studio", category: "Shirts", price: 18.9, images: ["photo-1596755094514-f87e34085b2c"], sizes: APPAREL, sold: 54, age: 4, description: "Lightweight chambray with a scattered micro-print. Breathable and easy for warm days.\n\n• 100% cotton chambray\n• Regular fit" },
  { name: "Crisp Oxford Shirt — White", brand: "Northline", category: "Shirts", price: 19.9, compare: 29.9, images: ["photo-1598033129183-c4f50c736f10"], sizes: APPAREL, sold: 133, age: 28, description: "A wardrobe staple. Smooth oxford cotton with a sharp collar that works with or without a tie.\n\n• 100% cotton oxford\n• Slim fit\n• Button cuffs" },
  { name: "Pullover Fleece Hoodie — Heather Grey", brand: "Field Day", category: "Hoodies & Sweats", price: 24.9, compare: 34.9, images: ["photo-1556821840-3a63f95609a7"], sizes: APPAREL, featured: true, sold: 276, age: 18, description: "Brushed-back fleece hoodie with a roomy hood and kangaroo pocket. The comfort pick.\n\n• 80% cotton, 20% polyester\n• Regular fit\n• Ribbed cuffs and hem" },
  { name: "Clean Crewneck Sweatshirt — White", brand: "Basic Theory", category: "Hoodies & Sweats", price: 19.9, images: ["photo-1620799140408-edc6dcb6d633"], sizes: APPAREL, sold: 88, age: 2, description: "A minimal crewneck sweatshirt in soft loopback cotton.\n\n• 100% cotton loopback\n• Regular fit" },
  { name: "Matching Fleece Set — Sunflower", brand: "Field Day", category: "Hoodies & Sweats", price: 34.9, compare: 49.9, images: ["photo-1515886657613-9f3515b0c78f"], sizes: APPAREL, featured: true, sold: 64, age: 5, description: "Cropped hoodie and jogger set in a sunny yellow fleece. Sold together.\n\n• Cotton-blend fleece\n• Hoodie + jogger\n• Relaxed fit" },
  { name: "Straight Fit Jeans — Indigo", brand: "Indigo Row", category: "Pants & Denim", price: 27.9, compare: 39.9, images: ["photo-1542272604-787c3835535d"], sizes: DENIM, featured: true, sold: 221, age: 45, description: "Classic five-pocket straight-leg jeans in a rinsed indigo wash.\n\n• 99% cotton, 1% elastane\n• Straight fit, mid rise\n• Waist sizes in inches" },
  { name: "Distressed Skinny Jeans", brand: "Indigo Row", category: "Pants & Denim", price: 25.9, images: ["photo-1541099649105-f69ad21f3246"], sizes: DENIM, sold: 77, age: 20, description: "Stretch skinny jeans with rip-and-repair details and a lived-in mid-blue wash.\n\n• 92% cotton, 6% polyester, 2% elastane\n• Skinny fit" },
  { name: "Cuffed Jogger — Blush", brand: "Mara Studio", category: "Pants & Denim", price: 16.9, compare: 22, images: ["photo-1594633312681-425c7b97ccd1"], sizes: APPAREL, sold: 59, age: 11, description: "Fluid, lightweight joggers with cargo pockets and elastic cuffs.\n\n• Viscose blend\n• Relaxed fit\n• Elastic waist with drawcord" },
  { name: "Moto Leather Jacket — Black", brand: "Northline", category: "Outerwear", price: 59, compare: 89, images: ["photo-1551028719-00167b16eac5"], sizes: APPAREL, featured: true, sold: 48, age: 30, description: "An asymmetric biker jacket in supple faux leather with silver hardware.\n\n• PU leather, polyester lining\n• Regular fit\n• Zip cuffs" },
  { name: "Lightweight Bomber — Rust", brand: "Northline", category: "Outerwear", price: 34.9, compare: 49.9, images: ["photo-1591047139829-d91aecb6caea"], sizes: APPAREL, sold: 71, age: 8, description: "A packable nylon bomber in a warm rust tone. Just enough layer for cool evenings.\n\n• 100% nylon shell\n• Ribbed collar and cuffs" },
  { name: "Utility Field Jacket — Olive", brand: "Northline", category: "Outerwear", price: 39.9, images: ["photo-1544022613-e87ca75a784a"], sizes: APPAREL, sold: 92, age: 16, description: "Four-pocket cotton field jacket with a drawcord waist.\n\n• 100% cotton twill\n• Relaxed fit" },
  { name: "Tailored Blazer — Navy", brand: "Mara Studio", category: "Outerwear", price: 49.9, compare: 79, images: ["photo-1617137968427-85924c800a22"], sizes: APPAREL, sold: 37, age: 22, description: "Single-breasted blazer with soft shoulders. Dress it up or wear it with denim.\n\n• Poly-viscose blend\n• Slim fit\n• Two-button front" },
  { name: "Knit Fringe Poncho — Cream", brand: "Mara Studio", category: "Outerwear", price: 22.9, images: ["photo-1434389677669-e08b4cac3105"], sizes: ONE, sold: 29, age: 1, description: "Open-knit poncho with fringed hem. Throw it on over anything.\n\n• Acrylic-cotton knit\n• One size" },
  { name: "Runner Knit — Crimson", brand: "Stride Lab", category: "Sneakers", price: 45, compare: 69, images: ["photo-1542291026-7eec264c27ff"], sizes: SHOES, featured: true, sold: 188, age: 10, description: "Breathable knit runner with a responsive foam sole. Light enough for daily miles.\n\n• Knit upper\n• Foam midsole\n• EU sizing" },
  { name: "Court Classic — Wheat", brand: "Stride Lab", category: "Sneakers", price: 54, compare: 79, images: ["photo-1549298916-b41d501d3772"], sizes: SHOES, sold: 142, age: 26, description: "Low-top court sneaker in warm wheat nubuck with a contrast sole.\n\n• Nubuck upper\n• Rubber cupsole\n• EU sizing" },
  { name: "Pastel Court Low", brand: "Stride Lab", category: "Sneakers", price: 49, compare: 65, images: ["photo-1595950653106-6c9ebd614d3a"], sizes: SHOES, sold: 103, age: 7, description: "Layered pastel panels on a stacked platform sole.\n\n• Leather and synthetic upper\n• Platform sole\n• EU sizing" },
  { name: "Air Cushion Runner — White/Orange", brand: "Stride Lab", category: "Sneakers", price: 52, images: ["photo-1600185365483-26d7a4cc7519"], sizes: SHOES, sold: 87, age: 13, description: "Visible cushioning and a retro runner silhouette.\n\n• Mesh and suede upper\n• Cushioned sole\n• EU sizing" },
  { name: "Skate Low — Burgundy", brand: "Stride Lab", category: "Sneakers", price: 32.9, compare: 45, images: ["photo-1525966222134-fcfa99b8ae77"], sizes: SHOES, sold: 176, age: 35, description: "Canvas skate shoe with a waffle-grip sole and side stripe.\n\n• Canvas and suede upper\n• Vulcanised rubber sole\n• EU sizing" },
  { name: "Perforated Court — White", brand: "Stride Lab", category: "Sneakers", price: 39.9, images: ["photo-1608231387042-66d1773070a5"], sizes: SHOES, sold: 120, age: 19, description: "Clean white court sneaker with perforated toe for breathability.\n\n• Synthetic leather upper\n• Rubber sole\n• EU sizing" },
  { name: "Everyday Backpack — Navy", brand: "Carry & Co.", category: "Bags", price: 24.9, compare: 35, images: ["photo-1553062407-98eeb64c6a62"], sizes: ONE, featured: true, sold: 154, age: 24, description: "Water-resistant backpack with a padded 15\" laptop sleeve and quick-access front pocket.\n\n• Recycled polyester\n• 20L capacity\n• Padded straps" },
  { name: "Structured Top-Handle Bag — Red", brand: "Carry & Co.", category: "Bags", price: 34.9, compare: 55, images: ["photo-1584917865442-de89df76afd3"], sizes: ONE, sold: 66, age: 15, description: "A polished top-handle bag with a removable shoulder strap.\n\n• Faux leather\n• Turn-lock closure\n• Detachable strap" },
  { name: "Woven Basket Bag — Tangerine", brand: "Carry & Co.", category: "Bags", price: 29.9, images: ["photo-1590874103328-eac38a683ce7"], sizes: ONE, sold: 41, age: 3, description: "Hand-woven body with a smooth top-handle. A summer standout.\n\n• Woven rattan-look body\n• Faux leather trim" },
  { name: "Classic Square Sunglasses", brand: "Solstice", category: "Accessories", price: 12.9, compare: 19.9, images: ["photo-1572635196237-14b3f281503f"], sizes: ONE, featured: true, sold: 260, age: 50, description: "The timeless square frame in glossy black with UV400 lenses.\n\n• Acetate-look frame\n• UV400 protection\n• Includes soft pouch" },
  { name: "Round Metal Sunglasses", brand: "Solstice", category: "Accessories", price: 14.9, images: ["photo-1511499767150-a48a237f0083"], sizes: ONE, sold: 118, age: 17, description: "Thin gold-tone round frame with green lenses.\n\n• Metal frame\n• UV400 protection" },
  { name: "Minimal Smart Watch — White", brand: "Halden", category: "Accessories", price: 39.9, compare: 59, images: ["photo-1523275335684-37898b6baf30"], sizes: ONE, sold: 73, age: 9, description: "Fitness tracking, notifications and a 7-day battery in a clean white case.\n\n• Silicone strap\n• Water resistant\n• 7-day battery" },
  { name: "Leather Strap Watch — Tan", brand: "Halden", category: "Accessories", price: 29.9, compare: 45, images: ["photo-1524592094714-0f0654e20314"], sizes: ONE, sold: 95, age: 31, description: "A slim quartz watch with a white dial and tan leather strap.\n\n• Quartz movement\n• 38mm case\n• Genuine leather strap" },
  { name: "Trucker Cap — White", brand: "Field Day", category: "Accessories", price: 9.9, images: ["photo-1588850561407-ed78c282e89b"], sizes: ONE, sold: 199, age: 27, description: "Foam-front trucker cap with mesh back and snapback closure.\n\n• Polyester foam front\n• Adjustable snapback" },
  { name: "Washed Dad Cap — Sand", brand: "Field Day", category: "Accessories", price: 8.9, compare: 12, images: ["photo-1575428652377-a2d80e2277fc"], sizes: ONE, sold: 147, age: 2, description: "Soft, unstructured cotton cap with a small embroidered motif.\n\n• Washed cotton twill\n• Adjustable strap" },
];

function stockFor(i: number, j: number, total: number) {
  if (total === 1) return 25 + ((i * 7) % 20);
  if (j === 0 && i % 5 === 0) return 0;
  if (j === total - 1 && i % 4 === 0) return 2;
  return 6 + ((i * 3 + j * 5) % 18);
}

export default {
  name: "CreateCatalog",
  async run(db: DataSource) {
    const brands = await db.getRepository(Brand).save(
      BRANDS.map((b, i) => ({ ...b, slug: slugify(b.name), sort_order: i })),
    );
    const categories = await db.getRepository(Category).save(
      CATEGORIES.map((c, i) => ({
        name: c.name,
        slug: slugify(c.name),
        image_url: img(c.image).replace("h=1500", "h=1200"),
        sort_order: i,
      })),
    );

    for (const [i, p] of PRODUCTS.entries()) {
      const created = moment().subtract(p.age, "days").subtract(i, "hours").toDate();
      const product = await db.getRepository(Product).save({
        name: p.name,
        slug: slugify(p.name),
        description: p.description,
        brand_id: brands.find((b) => b.name === p.brand)!.id,
        category_id: categories.find((c) => c.name === p.category)!.id,
        price: p.price,
        compare_at_price: p.compare || null,
        images: p.images.map(img),
        is_featured: !!p.featured,
        sold_count: p.sold,
        created_at: created,
        updated_at: created,
      });

      await db.getRepository(ProductVariant).save(
        p.sizes.map((s, j) => ({
          product_id: product.id,
          name: s,
          sku: `${slugify(p.brand).slice(0, 3).toUpperCase()}-${String(product.id).padStart(4, "0")}-${s.replace(/\s+/g, "").toUpperCase()}`,
          stock: stockFor(i, j, p.sizes.length),
          sort_order: j,
        })),
      );
    }
  },
};
