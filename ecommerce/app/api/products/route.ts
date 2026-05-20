import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");
  const category = searchParams.get("category");
  const featured = searchParams.get("featured");

  const where: Record<string, unknown> = {};
  if (type) where.type = type;
  if (category) where.category = category;
  if (featured === "true") where.featured = true;

  const products = await prisma.product.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(products);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { name, description, price, images, category, type, stock, downloadUrl, featured } = body;

  if (!name || !description || !price || !category || !type) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const product = await prisma.product.create({
    data: {
      name,
      description,
      price: parseFloat(price),
      images: JSON.stringify(images || []),
      category,
      type,
      stock: parseInt(stock || "0"),
      downloadUrl: downloadUrl || null,
      featured: featured || false,
    },
  });

  return NextResponse.json(product, { status: 201 });
}
