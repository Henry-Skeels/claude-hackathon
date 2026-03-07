/**
 * CareerTreeView — renders the career tree as an interactive graph.
 * Uses @xyflow/react (React Flow) for node/edge rendering and
 * @dagrejs/dagre for automatic top-down hierarchical layout.
 *
 * Props:
 *   tree        — the CareerTree data (nodes + edges)
 *   onNodeClick — called when a user clicks a tree node
 */

import { useCallback, useMemo } from "react";
import {
  ReactFlow,
  type Node,
  type Edge,
  type NodeMouseHandler,
  Background,
  Controls,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import Dagre from "@dagrejs/dagre";

import type { CareerTree, NodeType } from "../types";
import "./CareerTreeView.css";

/* ── Node config per type ─────────────────────────────────────────────────── */

const NODE_CONFIG: Record<
  NodeType,
  { width: number; height: number; bg: string; color: string; border: string; fontSize: number; fontWeight: number }
> = {
  root: { width: 220, height: 60, bg: "#1e293b", color: "#f8fafc", border: "2px solid #0f172a", fontSize: 16, fontWeight: 700 },
  domain: { width: 190, height: 50, bg: "#2563eb", color: "#ffffff", border: "2px solid #1d4ed8", fontSize: 14, fontWeight: 600 },
  role: { width: 170, height: 44, bg: "#ffffff", color: "#1e293b", border: "2px solid #94a3b8", fontSize: 13, fontWeight: 500 },
  specialisation: { width: 160, height: 40, bg: "#f1f5f9", color: "#475569", border: "1px solid #cbd5e1", fontSize: 12, fontWeight: 400 },
};

const CHAR_WIDTH_RATIO = 0.6;
const H_PADDING = 32;

function estimateNodeWidth(label: string, type: NodeType): number {
  const cfg = NODE_CONFIG[type] ?? NODE_CONFIG.role;
  const estimated = Math.ceil(label.length * cfg.fontSize * CHAR_WIDTH_RATIO) + H_PADDING;
  return Math.max(cfg.width, estimated);
}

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

  // Register nodes with their type-specific dimensions
  for (const n of tree.nodes) {
    const cfg = NODE_CONFIG[n.type] ?? NODE_CONFIG.role;
    const width = estimateNodeWidth(n.label, n.type);
    g.setNode(n.id, { width, height: cfg.height });
  }

  // Register edges
  for (const e of tree.edges) {
    g.setEdge(e.source, e.target);
  }

  Dagre.layout(g);

  // Build React Flow nodes with dagre-computed positions and inline styles
  const nodes: Node[] = tree.nodes.map((n) => {
    const pos = g.node(n.id);
    const cfg = NODE_CONFIG[n.type] ?? NODE_CONFIG.role;
    const width = estimateNodeWidth(n.label, n.type);
    return {
      id: n.id,
      data: { label: n.label },
      position: {
        x: pos.x - width / 2,
        y: pos.y - cfg.height / 2,
      },
      className: `career-node career-node--${n.type}`,
      style: {
        width,
        height: cfg.height,
        minWidth: cfg.width,
        backgroundColor: cfg.bg,
        color: cfg.color,
        border: cfg.border,
        fontSize: cfg.fontSize,
        fontWeight: cfg.fontWeight,
        borderRadius: 8,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center" as const,
        padding: "6px 12px",
        cursor: "pointer",
        overflow: "hidden",
        wordBreak: "break-word" as const,
        lineHeight: 1.2,
      },
    };
  });

  // Build React Flow edges with smoothstep type and animation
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
        onNodeClick={handleNodeClick}
        fitView
      >
        <Background />
        <Controls />
      </ReactFlow>
    </div>
  );
}
