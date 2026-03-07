/**
 * CareerTreeView — renders the career tree as an interactive graph.
 * Uses @xyflow/react (React Flow) for node/edge rendering and
 * @dagrejs/dagre for automatic top-down hierarchical layout.
 *
 * Props:
 *   tree        — the CareerTree data (nodes + edges)
 *   onNodeClick — called when a user clicks a tree node
 */

import { memo, useCallback, useMemo } from "react";
import {
  ReactFlow,
  Handle,
  Position,
  type Node,
  type Edge,
  type NodeMouseHandler,
  type NodeProps,
  Background,
  Controls,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import Dagre from "@dagrejs/dagre";

import type { CareerTree, NodeType } from "../types";
import "./CareerTreeView.css";

/* ── Node size constants ──────────────────────────────────────────────────── */

const MIN_DIMENSIONS: Record<NodeType, { width: number; height: number }> = {
  root: { width: 220, height: 60 },
  domain: { width: 190, height: 50 },
  role: { width: 170, height: 44 },
  specialisation: { width: 160, height: 40 },
};

const FONT_SIZE: Record<NodeType, number> = {
  root: 16,
  domain: 14,
  role: 13,
  specialisation: 12,
};

// Average character width as a fraction of font-size (tuned for common fonts)
const CHAR_WIDTH_RATIO = 0.62;
// Total horizontal padding: 12px left + 12px right + 8px buffer
const H_PADDING = 32;
// Total vertical padding: 6px top + 6px bottom + 4px buffer
const V_PADDING = 16;

function estimateWidth(label: string, type: NodeType): number {
  const fontSize = FONT_SIZE[type];
  const min = MIN_DIMENSIONS[type].width;
  const estimated = Math.ceil(label.length * fontSize * CHAR_WIDTH_RATIO) + H_PADDING;
  return Math.max(min, estimated);
}

function estimateHeight(label: string, type: NodeType, width: number): number {
  const fontSize = FONT_SIZE[type];
  const min = MIN_DIMENSIONS[type].height;
  const innerWidth = width - H_PADDING;
  const charsPerLine = Math.max(
    1,
    Math.floor(innerWidth / (fontSize * CHAR_WIDTH_RATIO)),
  );
  const lines = Math.ceil(label.length / charsPerLine);
  const lineHeight = fontSize * 1.45;
  return Math.max(min, Math.ceil(lines * lineHeight) + V_PADDING);
}

/* ── Custom node component ────────────────────────────────────────────────── */
// Using a custom node bypasses React Flow's default node styles (.react-flow__node-default)
// which have conflicting padding/width/overflow that prevent our boxes from sizing correctly.

const CareerNodeComponent = memo(({ data }: NodeProps) => {
  const nodeType = (data.nodeType as NodeType) ?? "role";
  return (
    <>
      <Handle type="target" position={Position.Top} className="career-handle" />
      <div className={`career-node career-node--${nodeType}`}>{String(data.label)}</div>
      <Handle type="source" position={Position.Bottom} className="career-handle" />
    </>
  );
});

const NODE_TYPES = { careerNode: CareerNodeComponent };

/* ── Dagre layout helper ──────────────────────────────────────────────────── */

function layoutTree(tree: CareerTree): { nodes: Node[]; edges: Edge[] } {
  const g = new Dagre.graphlib.Graph().setDefaultEdgeLabel(() => ({}));

  g.setGraph({
    rankdir: "TB",
    nodesep: 60,
    ranksep: 100,
    marginx: 20,
    marginy: 20,
  });

  // Pre-compute dimensions so we can reuse them when building React Flow nodes
  const dims = new Map<string, { width: number; height: number }>();
  for (const n of tree.nodes) {
    const width = estimateWidth(n.label, n.type);
    const height = estimateHeight(n.label, n.type, width);
    dims.set(n.id, { width, height });
    g.setNode(n.id, { width, height });
  }

  for (const e of tree.edges) {
    g.setEdge(e.source, e.target);
  }

  Dagre.layout(g);

  const nodes: Node[] = tree.nodes.map((n) => {
    const pos = g.node(n.id);
    const { width, height } = dims.get(n.id)!;
    return {
      id: n.id,
      type: "careerNode",
      data: { label: n.label, nodeType: n.type },
      position: {
        x: pos.x - width / 2,
        y: pos.y - height / 2,
      },
      // Only constrain width; height is determined by content via CSS min-height
      style: { width },
    };
  });

  const edges: Edge[] = tree.edges.map((e) => ({
    id: `${e.source}-${e.target}`,
    source: e.source,
    target: e.target,
    type: "smoothstep",
    animated: true,
  }));

  return { nodes, edges };
}

/* ── Component ────────────────────────────────────────────────────────────── */

interface Props {
  tree: CareerTree;
  onNodeClick: (nodeId: string) => void;
}

export default function CareerTreeView({ tree, onNodeClick }: Props) {
  const { nodes: flowNodes, edges: flowEdges } = useMemo(
    () => layoutTree(tree),
    [tree],
  );

  const handleNodeClick: NodeMouseHandler = useCallback(
    (_event, node) => {
      onNodeClick(node.id);
    },
    [onNodeClick],
  );

  return (
    <div style={{ width: "100%", height: "600px" }}>
      <ReactFlow
        nodes={flowNodes}
        edges={flowEdges}
        nodeTypes={NODE_TYPES}
        onNodeClick={handleNodeClick}
        fitView
      >
        <Background />
        <Controls />
      </ReactFlow>
    </div>
  );
}
