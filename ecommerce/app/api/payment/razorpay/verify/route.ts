import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/db";

export async function POST(request: NextRequest) {
  const { razorpay_payment_id, razorpay_order_id, razorpay_signature, orderId } =
    await request.json();

  const expectedSignature = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest("hex");

  if (expectedSignature !== razorpay_signature) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  await prisma.order.update({
    where: { id: orderId },
    data: { status: "paid", paymentId: razorpay_payment_id },
  });

  return NextResponse.json({ success: true });
}
