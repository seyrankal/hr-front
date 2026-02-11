import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, code, nodeTypeId, parentId, metadata } = body;

    if (!name || !nodeTypeId) {
      return NextResponse.json(
        { error: "name and nodeTypeId are required" },
        { status: 400 }
      );
    }

    // Get the new node's type
    const newNodeType = await prisma.nodeType.findUnique({
      where: { id: nodeTypeId },
    });
    if (!newNodeType) {
      return NextResponse.json(
        { error: "Invalid node type" },
        { status: 400 }
      );
    }

    // Calculate depth and validate hierarchy
    let depth = 0;
    if (parentId) {
      const parent = await prisma.orgNode.findUnique({
        where: { id: parentId },
        include: { nodeType: true },
      });
      if (!parent) {
        return NextResponse.json(
          { error: "Parent node not found" },
          { status: 404 }
        );
      }
      depth = parent.depth + 1;

      // Validate: child type must have higher sortOrder than parent type
      if (newNodeType.sortOrder <= parent.nodeType.sortOrder) {
        return NextResponse.json(
          {
            error: `"${newNodeType.name}" (Seviye ${newNodeType.sortOrder + 1}) "${parent.nodeType.name}" (Seviye ${parent.nodeType.sortOrder + 1}) altina eklenemez`,
          },
          { status: 400 }
        );
      }
    }

    // Get max sortOrder among siblings
    const maxSort = await prisma.orgNode.aggregate({
      where: { parentId: parentId || null },
      _max: { sortOrder: true },
    });
    const sortOrder = (maxSort._max.sortOrder ?? -1) + 1;

    const node = await prisma.orgNode.create({
      data: {
        name,
        code: code || null,
        nodeTypeId,
        parentId: parentId || null,
        depth,
        sortOrder,
        metadata: metadata || null,
      },
      include: { nodeType: true },
    });

    return NextResponse.json(node, { status: 201 });
  } catch (error) {
    console.error("Failed to create node:", error);
    return NextResponse.json(
      { error: "Failed to create node" },
      { status: 500 }
    );
  }
}
