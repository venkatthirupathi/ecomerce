import { NextRequest, NextResponse } from "next/server";
import { razorpay } from "@/lib/razorpay";
import { prisma } from "@/lib/db";

export async function POST(request: NextRequest) {
  const { amount, items, customer } = await request.json();

  if (!amount || !items?.length) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const amountInPaise = Math.round(amount * 100);

  const order = await razorpay.orders.create({
    amount: amountInPaise,
    currency: "INR",
    receipt: `rcpt_${Date.now()}`,
  });

  const dbOrder = await prisma.order.create({
    data: {
      customerName: customer.name || "Guest",
      customerEmail: customer.email || "",
      total: amount,
      status: "pending",
      paymentMethod: "razorpay",
      paymentId: order.id,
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

  return NextResponse.json({ ...order, dbOrderId: dbOrder.id });
}
