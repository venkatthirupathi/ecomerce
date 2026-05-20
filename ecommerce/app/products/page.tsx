import { prisma } from "@/lib/db";
import ProductCard from "@/components/ProductCard";
import { SlidersHorizontal } from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

interface SearchParams {
  type?: string;
  category?: string;
  q?: string;
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const { type, category, q } = params;

  const where: Record<string, unknown> = {};
  if (type && type !== "all") where.type = type;
  if (category) where.category = category;
  if (q) where.name = { contains: q };

  const [products, categories] = await Promise.all([
    prisma.product.findMany({ where, orderBy: { createdAt: "desc" } }),
    prisma.product.groupBy({ by: ["category"] }),
  ]);

  const filters = [
    { label: "All", href: "/products" },
    { label: "Digital", href: "/products?type=digital" },
    { label: "Physical", href: "/products?type=physical" },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Products</h1>
        <p className="text-gray-500 mt-1">{products.length} products found</p>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar Filters */}
        <aside className="w-full md:w-56 flex-shrink-0">
          <div className="bg-white rounded-2xl border border-gray-200 p-5">
            <h3 className="font-semibold text-gray-700 mb-4 flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4" /> Filters
            </h3>

            <div className="mb-5">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
                Type
              </p>
              <div className="flex flex-col gap-1">
                {filters.map((f) => {
                  const active =
                    (f.label === "All" && !type) ||
                    (f.label === "Digital" && type === "digital") ||
                    (f.label === "Physical" && type === "physical");
                  return (
                    <Link
                      key={f.label}
                      href={f.href}
                      className={`px-3 py-2 rounded-lg text-sm transition-colors ${
                        active
                          ? "bg-indigo-50 text-indigo-700 font-medium"
                          : "text-gray-600 hover:bg-gray-50"
                      }`}
                    >
                      {f.label}
                    </Link>
                  );
                })}
              </div>
            </div>

            {categories.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
                  Category
                </p>
                <div className="flex flex-col gap-1">
                  {categories.map((c) => (
                    <Link
                      key={c.category}
                      href={`/products?category=${c.category}`}
                      className={`px-3 py-2 rounded-lg text-sm transition-colors ${
                        category === c.category
                          ? "bg-indigo-50 text-indigo-700 font-medium"
                          : "text-gray-600 hover:bg-gray-50"
                      }`}
                    >
                      {c.category}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Product Grid */}
        <div className="flex-1">
          {products.length === 0 ? (
            <div className="text-center py-20 text-gray-400">
              <p className="text-lg">No products found.</p>
              <Link href="/products" className="text-indigo-600 text-sm hover:underline mt-2 block">
                Clear filters
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
