import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const nodeTypes = await prisma.nodeType.findMany({
      orderBy: { sortOrder: "asc" },
    });
    return NextResponse.json(nodeTypes);
  } catch (error) {
    console.error("Failed to fetch node types:", error);
    return NextResponse.json(
      { error: "Failed to fetch node types" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, color, icon } = body;

    if (!name) {
      return NextResponse.json(
        { error: "name is required" },
        { status: 400 }
      );
    }

    const maxSort = await prisma.nodeType.aggregate({
      _max: { sortOrder: true },
    });
    const sortOrder = (maxSort._max.sortOrder ?? -1) + 1;

    const nodeType = await prisma.nodeType.create({
      data: {
        name,
        color: color || "#3B82F6",
        icon: icon || "folder",
        sortOrder,
      },
    });

    return NextResponse.json(nodeType, { status: 201 });
  } catch (error) {
    console.error("Failed to create node type:", error);
    return NextResponse.json(
      { error: "Failed to create node type" },
      { status: 500 }
    );
  }
}
