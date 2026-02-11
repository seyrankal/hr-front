import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Insert a new node BETWEEN a parent and its children
// This creates a new intermediate level in the hierarchy
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, code, nodeTypeId, parentId } = body;

    if (!name || !nodeTypeId) {
      return NextResponse.json(
        { error: "name and nodeTypeId are required" },
        { status: 400 }
      );
    }

    // Calculate depth
    let depth = 0;
    if (parentId) {
      const parent = await prisma.orgNode.findUnique({
        where: { id: parentId },
      });
      if (!parent) {
        return NextResponse.json(
          { error: "Parent node not found" },
          { status: 404 }
        );
      }
      depth = parent.depth + 1;
    }

    // Use a transaction to atomically:
    // 1. Create the new intermediate node
    // 2. Re-parent all current children of parentId to the new node
    // 3. Update depths recursively
    const result = await prisma.$transaction(async (tx) => {
      // Create new intermediate node
      const newNode = await tx.orgNode.create({
        data: {
          name,
          code: code || null,
          nodeTypeId,
          parentId: parentId || null,
          depth,
          sortOrder: 0,
        },
        include: { nodeType: true },
      });

      // Find all current children of the parent
      const currentChildren = await tx.orgNode.findMany({
        where: {
          parentId: parentId || null,
          id: { not: newNode.id },
        },
      });

      // Re-parent those children under the new node
      if (currentChildren.length > 0) {
        await tx.orgNode.updateMany({
          where: {
            id: { in: currentChildren.map((c) => c.id) },
          },
          data: {
            parentId: newNode.id,
          },
        });

        // Recursively update depths for all descendants
        await updateDepthsRecursive(tx, newNode.id, depth + 1);
      }

      return newNode;
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error("Failed to insert between:", error);
    return NextResponse.json(
      { error: "Failed to insert between" },
      { status: 500 }
    );
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function updateDepthsRecursive(tx: any, parentId: string, depth: number) {
  const children = await tx.orgNode.findMany({
    where: { parentId },
    select: { id: true },
  });

  if (children.length === 0) return;

  await tx.orgNode.updateMany({
    where: { parentId },
    data: { depth },
  });

  for (const child of children) {
    await updateDepthsRecursive(tx, child.id, depth + 1);
  }
}
