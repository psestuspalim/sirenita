import { type Edge, type Node, Position, MarkerType } from '@xyflow/svelte';

export const layoutGraph = (nodes: Node[], edges: Edge[]) => {
  // Simple grid layout to replace dagre
  const nodeWidth = 150;
  const nodeHeight = 50;
  const cols = Math.ceil(Math.sqrt(nodes.length));

  return {
    nodes: nodes.map((node, index) => {
      const col = index % cols;
      const row = Math.floor(index / cols);
      return {
        ...node,
        targetPosition: Position.Top,
        sourcePosition: Position.Bottom,
        position: {
          x: col * (nodeWidth + 50),
          y: row * (nodeHeight + 50)
        }
      };
    }),
    edges
  };
};

export const mermaidToFlow = (code: string): { nodes: Node[]; edges: Edge[] } => {
  const nodes: Node[] = [];
  const edges: Edge[] = [];
  const nodeMap = new Map<string, Node>();

  const lines = code.split('\n');

  // Basic Regex for Node: id[Label] or id(Label) or id{Label} or just id
  // This is a simplified parser.
  const nodeRegex = /([a-zA-Z0-9_]+)(?:\[(.+?)\]|\((.+?)\)|\{(.+?)\})?/;
  // Basic Regex for Edge: A --> B or A --- B
  const edgeRegex = /([a-zA-Z0-9_]+)\s*(-{2,}>?|-?\.->?)\s*([a-zA-Z0-9_]+)(?:\|(.+?)\|)?/;

  let nodeIdCounter = 0;

  lines.forEach((line) => {
    line = line.trim();
    if (!line || line.startsWith('graph') || line.startsWith('flowchart')) return;

    // Check for Edge first (A --> B)
    const edgeMatch = line.match(edgeRegex);
    if (edgeMatch) {
      const sourceId = edgeMatch[1];
      const relation = edgeMatch[2];
      const targetId = edgeMatch[3];
      const label = edgeMatch[4] || '';

      // Ensure nodes exist
      [sourceId, targetId].forEach((id) => {
        if (!nodeMap.has(id)) {
          const newNode: Node = {
            id,
            position: { x: 0, y: 0 },
            data: { label: id },
            type: 'default' // 'input', 'output' could be inferred
          };
          nodes.push(newNode);
          nodeMap.set(id, newNode);
        }
      });

      edges.push({
        id: `e${sourceId}-${targetId}-${nodeIdCounter++}`,
        label: label,
        markerEnd: relation.includes('>') ? { type: MarkerType.ArrowClosed } : undefined,
        source: sourceId,
        target: targetId,
        type: 'default'
      });
      return;
    }

    // Check for Node Definition (A[Label])
    const nodeMatch = line.match(nodeRegex);
    if (nodeMatch) {
      const id = nodeMatch[1];
      const label = nodeMatch[2] || nodeMatch[3] || nodeMatch[4] || id; // Prioritize brackets

      if (nodeMap.has(id)) {
        // Update existing node label if previously just inferred from edge
        const node = nodeMap.get(id);
        if (node) {
          node.data = { ...node.data, label };
        }
      } else {
        const newNode: Node = {
          id,
          position: { x: 0, y: 0 },
          data: { label },
          type: 'default'
        };
        nodes.push(newNode);
        nodeMap.set(id, newNode);
      }
    }
  });

  return layoutGraph(nodes, edges);
};

export const flowToMermaid = (nodes: Node[], edges: Edge[]): string => {
  let code = 'flowchart TD\n';

  // Add nodes with labels
  nodes.forEach((node) => {
    const label = node.data.label || node.id;
    // Simple heuristic for shapes: if [] used in input, preserve?
    // For now, default to []
    code += `    ${node.id}["${label}"]\n`;
  });

  // Add edges
  edges.forEach((edge) => {
    const arrow = edge.markerEnd ? '-->' : '---';
    const label = edge.label ? `|"${edge.label}"|` : '';
    code += `    ${edge.source} ${arrow}${label} ${edge.target}\n`;
  });

  return code;
};
