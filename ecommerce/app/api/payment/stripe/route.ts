import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { prisma } from "@/lib/db";

export async function POST(request: NextRequest) {
  const { items, customer } = await request.json();

  if (!items?.length) {
    return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
  }

  const dbOrder = await prisma.order.create({
    data: {
      customerName: customer.name || "Guest",
      customerEmail: customer.email || "",
      total: items.reduce(
        (sum: number, i: { price: number; quantity: number }) => sum + i.price * i.quantity,
        0
      ),
      status: "pending",
      paymentMethod: "stripe",
      shippingAddress: `${customer.address || ""}, ${customer.city || ""} ${customer.pincode || ""}`.trim(),
      items: {
        create: items.map((item: { id: string; price: number; quantity: number }) => ({
          productId: item.id,
          quantity: item.quantity,
          price: item.price,
        })),
      },
    },
  });

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ["card"],
    line_items: items.map(
      (item: { name: string; price: number; quantity: number; image: string }) => ({
        price_data: {
          currency: "inr",
          product_data: {
            name: item.name,
            images: item.image ? [item.image] : [],
          },
          unit_amount: Math.round(item.price * 100),
        },
        quantity: item.quantity,
      })
    ),
    mode: "payment",
    success_url: `${process.env.NEXTAUTH_URL}/checkout/success?orderId=${dbOrder.id}&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${process.env.NEXTAUTH_URL}/checkout`,
    metadata: { orderId: dbOrder.id },
    customer_email: customer.email || undefined,
  });

  return NextResponse.json({ url: session.url });
}
