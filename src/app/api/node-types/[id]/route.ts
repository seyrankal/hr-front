import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { name, color, icon } = body;

    const nodeType = await prisma.nodeType.update({
      where: { id },
      data: {
        ...(name !== undefined && { name }),
        ...(color !== undefined && { color }),
        ...(icon !== undefined && { icon }),
      },
    });

    return NextResponse.json(nodeType);
  } catch (error) {
    console.error("Failed to update node type:", error);
    return NextResponse.json(
      { error: "Failed to update node type" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Check if any nodes use this type
    const nodeCount = await prisma.orgNode.count({
      where: { nodeTypeId: id },
    });

    if (nodeCount > 0) {
      return NextResponse.json(
        { error: `Cannot delete: ${nodeCount} node(s) use this type` },
        { status: 400 }
      );
    }

    await prisma.nodeType.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete node type:", error);
    return NextResponse.json(
      { error: "Failed to delete node type" },
      { status: 500 }
    );
  }
}
