import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/org-tree/by-root?slug=abc-holding-organizasyon
export async function GET(request: NextRequest) {
  try {
    const slug = request.nextUrl.searchParams.get("slug");
    if (!slug) {
      return NextResponse.json({ error: "slug required" }, { status: 400 });
    }

    // Extract company name from slug: "abc-holding-organizasyon" -> find matching root
    const nameFromSlug = slug
      .replace(/-organizasyon$/, "")
      .replace(/-/g, " ");

    // Find root node matching the slug (case-insensitive)
    const allRoots = await prisma.orgNode.findMany({
      where: { parentId: null },
      include: { nodeType: true },
    });

    const root = allRoots.find(
      (r) => r.name.toLowerCase().replace(/\s+/g, " ").trim() === nameFromSlug.toLowerCase()
    );

    if (!root) {
      return NextResponse.json({ error: "Company not found" }, { status: 404 });
    }

    // Fetch all nodes and build tree from this root
    const allNodes = await prisma.orgNode.findMany({
      include: { nodeType: true },
      orderBy: [{ depth: "asc" }, { sortOrder: "asc" }, { name: "asc" }],
    });

    type TreeNode = (typeof allNodes)[number] & { children: TreeNode[] };
    const nodeMap = new Map<string, TreeNode>();
    for (const node of allNodes) {
      nodeMap.set(node.id, { ...node, children: [] });
    }
    for (const node of allNodes) {
      const treeNode = nodeMap.get(node.id)!;
      if (node.parentId && nodeMap.has(node.parentId)) {
        nodeMap.get(node.parentId)!.children.push(treeNode);
      }
    }

    const rootTree = nodeMap.get(root.id);
    return NextResponse.json(rootTree || null);
  } catch (error) {
    console.error("Failed to fetch tree by root:", error);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
