export type Product = {
  id: string; slug: string; name: string; category: string; price: number; originalPrice?: number;
  condition: string; description: string; image: string; stock: number; sizes?: string[]; featured?: boolean; isNew?: boolean;
};

export const categories = [
  { slug: "clothing", name: "Clothing", image: "/branding/category-clothing.svg" },
  { slug: "shoes", name: "Shoes", image: "/branding/category-shoes.svg" },
  { slug: "iphones", name: "iPhones", image: "/branding/category-iphones.svg" },
  { slug: "accessories", name: "Accessories", image: "/branding/category-accessories.svg" },
];

export const demoProducts: Product[] = [
  { id: "1", slug: "washed-denim-jacket", name: "Washed denim jacket", category: "clothing", price: 28000, condition: "Very good", description: "A relaxed denim layer with gentle fading and clean seams. Condition note: light wear at cuffs.", image: "/branding/product-denim.svg", stock: 2, sizes: ["M", "L"], featured: true, isNew: true },
  { id: "2", slug: "leather-loafers", name: "Leather loafers", category: "shoes", price: 45000, originalPrice: 52000, condition: "Excellent", description: "Polished leather loafers with minimal sole wear. Condition note: small crease across one vamp.", image: "/branding/product-loafer.svg", stock: 1, sizes: ["42"], featured: true },
  { id: "3", slug: "iphone-12-128gb", name: "iPhone 12 · 128GB", category: "iphones", price: 480000, condition: "Very good", description: "Blue iPhone 12 with 86% battery health. Includes charging cable. Condition note: faint scuff along lower edge.", image: "/branding/product-phone.svg", stock: 1, featured: true, isNew: true },
  { id: "4", slug: "woven-tote", name: "Woven market tote", category: "accessories", price: 18000, condition: "Excellent", description: "A soft structured tote for everyday carry. Condition note: no visible defects.", image: "/branding/product-tote.svg", stock: 3, isNew: true },
];

export const formatMWK = (amount: number) => `MWK ${new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(amount)}`;
export const getProduct = (slug: string) => demoProducts.find((product) => product.slug === slug);
