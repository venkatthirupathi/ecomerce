import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import path from "path";

const dbPath = path.resolve("prisma/dev.db");
const adapter = new PrismaBetterSqlite3({ url: dbPath });
const prisma = new PrismaClient({ adapter });

const products = [
  {
    name: "Premium UI Kit",
    description: "A comprehensive collection of 200+ UI components for React and Tailwind CSS. Includes dark mode variants and responsive designs.",
    price: 1499,
    images: JSON.stringify(["https://placehold.co/400x400/e0e7ff/4f46e5?text=UI+Kit"]),
    category: "Templates",
    type: "digital",
    stock: 0,
    downloadUrl: "https://example.com/downloads/ui-kit.zip",
    featured: true,
  },
  {
    name: "Wireless Bluetooth Headphones",
    description: "High-fidelity audio with active noise cancellation, 40-hour battery life, and premium over-ear comfort.",
    price: 3999,
    images: JSON.stringify(["https://placehold.co/400x400/fef3c7/d97706?text=Headphones"]),
    category: "Electronics",
    type: "physical",
    stock: 25,
    featured: true,
  },
  {
    name: "The Entrepreneur Playbook",
    description: "A practical guide to building your first profitable business online. Includes worksheets, templates, and case studies.",
    price: 599,
    images: JSON.stringify(["https://placehold.co/400x400/d1fae5/059669?text=E-Book"]),
    category: "E-Books",
    type: "digital",
    stock: 0,
    downloadUrl: "https://example.com/downloads/entrepreneur-playbook.pdf",
    featured: true,
  },
  {
    name: "Ergonomic Laptop Stand",
    description: "Adjustable aluminum laptop stand for perfect posture. Compatible with all laptop sizes from 11 to 17 inches.",
    price: 1299,
    images: JSON.stringify(["https://placehold.co/400x400/ede9fe/7c3aed?text=Stand"]),
    category: "Accessories",
    type: "physical",
    stock: 50,
    featured: false,
  },
  {
    name: "Social Media Content Pack",
    description: "300+ ready-to-use social media templates for Instagram, Twitter, and LinkedIn. Editable in Canva.",
    price: 899,
    images: JSON.stringify(["https://placehold.co/400x400/fee2e2/dc2626?text=Content+Pack"]),
    category: "Templates",
    type: "digital",
    stock: 0,
    downloadUrl: "https://example.com/downloads/social-pack.zip",
    featured: true,
  },
  {
    name: "Mechanical Keyboard",
    description: "Compact 75% layout mechanical keyboard with Cherry MX Brown switches. RGB backlit with programmable keys.",
    price: 4599,
    images: JSON.stringify(["https://placehold.co/400x400/ecfdf5/10b981?text=Keyboard"]),
    category: "Electronics",
    type: "physical",
    stock: 15,
    featured: false,
  },
  {
    name: "Figma Icon Library",
    description: "5000+ pixel-perfect icons in Figma format. Includes solid, outline, and duotone styles.",
    price: 299,
    images: JSON.stringify(["https://placehold.co/400x400/fdf4ff/a855f7?text=Icons"]),
    category: "Design Assets",
    type: "digital",
    stock: 0,
    downloadUrl: "https://example.com/downloads/icon-library.fig",
    featured: false,
  },
  {
    name: "Desk Organizer Set",
    description: "Minimalist bamboo desk organizer with 5 compartments. Perfect for keeping your workspace tidy.",
    price: 749,
    images: JSON.stringify(["https://placehold.co/400x400/fef9c3/ca8a04?text=Organizer"]),
    category: "Office",
    type: "physical",
    stock: 40,
    featured: false,
  },
];

async function main() {
  console.log("Seeding database...");
  for (const product of products) {
    await prisma.product.create({ data: product });
  }
  console.log(`Created ${products.length} products.`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
