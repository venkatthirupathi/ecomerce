import Link from "next/link";
import { CheckCircle, ShoppingBag } from "lucide-react";

export default async function SuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ orderId?: string }>;
}) {
  const { orderId } = await searchParams;

  return (
    <div className="max-w-2xl mx-auto px-4 py-24 text-center">
      <div className="bg-green-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
        <CheckCircle className="w-10 h-10 text-green-500" />
      </div>
      <h1 className="text-3xl font-bold text-gray-900 mb-4">Order Confirmed!</h1>
      <p className="text-gray-500 mb-2">
        Thank you for your purchase. Your order has been placed successfully.
      </p>
      {orderId && (
        <p className="text-sm text-gray-400 mb-8">
          Order ID: <span className="font-mono text-gray-600">{orderId}</span>
        </p>
      )}
      <Link
        href="/products"
        className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-8 py-3 rounded-full inline-flex items-center gap-2 transition-colors"
      >
        <ShoppingBag className="w-4 h-4" /> Continue Shopping
      </Link>
    </div>
  );
}
