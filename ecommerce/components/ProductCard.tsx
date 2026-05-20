"use client";

import Link from "next/link";
import { ShoppingCart, Download, Star } from "lucide-react";
import { useCart } from "@/lib/cart-store";

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  images: string;
  category: string;
  type: string;
  stock: number;
  featured: boolean;
}

export default function ProductCard({ product }: { product: Product }) {
  const addItem = useCart((s) => s.addItem);
  const images: string[] = JSON.parse(product.images || "[]");
  const image = images[0] || "/placeholder.jpg";

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      image,
      type: product.type,
    });
  };

  return (
    <Link href={`/products/${product.id}`} className="group block">
      <div className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden border border-gray-100">
        <div className="relative aspect-square bg-gray-50 overflow-hidden">
          <img
            src={image}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={(e) => {
              (e.target as HTMLImageElement).src =
                "https://placehold.co/400x400/e0e7ff/4f46e5?text=Product";
            }}
          />
          <div className="absolute top-3 left-3 flex gap-2">
            <span
              className={`text-xs font-semibold px-2 py-1 rounded-full ${
                product.type === "digital"
                  ? "bg-purple-100 text-purple-700"
                  : "bg-green-100 text-green-700"
              }`}
            >
              {product.type === "digital" ? "Digital" : "Physical"}
            </span>
            {product.featured && (
              <span className="text-xs font-semibold px-2 py-1 rounded-full bg-yellow-100 text-yellow-700 flex items-center gap-1">
                <Star className="w-3 h-3 fill-current" /> Featured
              </span>
            )}
          </div>
        </div>

        <div className="p-4">
          <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">{product.category}</p>
          <h3 className="font-semibold text-gray-900 mb-1 truncate group-hover:text-indigo-600 transition-colors">
            {product.name}
          </h3>
          <p className="text-sm text-gray-500 line-clamp-2 mb-3">{product.description}</p>

          <div className="flex items-center justify-between">
            <span className="text-lg font-bold text-indigo-600">
              ₹{product.price.toLocaleString("en-IN")}
            </span>
            <button
              onClick={handleAddToCart}
              disabled={product.type === "physical" && product.stock === 0}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 text-white text-sm font-medium px-3 py-2 rounded-xl transition-colors"
            >
              {product.type === "digital" ? (
                <Download className="w-4 h-4" />
              ) : (
                <ShoppingCart className="w-4 h-4" />
              )}
              {product.type === "physical" && product.stock === 0
                ? "Out of Stock"
                : "Add to Cart"}
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
}
