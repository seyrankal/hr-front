export interface NodeType {
  id: string;
  name: string;
  color: string;
  icon: string;
  sortOrder: number;
}

export interface OrgNode {
  id: string;
  name: string;
  code: string | null;
  nodeTypeId: string;
  nodeType: NodeType;
  parentId: string | null;
  sortOrder: number;
  depth: number;
  metadata: Record<string, unknown> | null;
  children: OrgNode[];
}
