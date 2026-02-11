import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Reorder node types - accepts an array of {id, sortOrder}
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { order } = body as { order: { id: string; sortOrder: number }[] };

    if (!order || !Array.isArray(order)) {
      return NextResponse.json(
        { error: "order array is required" },
        { status: 400 }
      );
    }

    await prisma.$transaction(
      order.map((item) =>
        prisma.nodeType.update({
          where: { id: item.id },
          data: { sortOrder: item.sortOrder },
        })
      )
    );

    const updated = await prisma.nodeType.findMany({
      orderBy: { sortOrder: "asc" },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Failed to reorder:", error);
    return NextResponse.json(
      { error: "Failed to reorder" },
      { status: 500 }
    );
  }
}
