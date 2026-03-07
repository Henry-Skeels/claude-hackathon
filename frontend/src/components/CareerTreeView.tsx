/**
 * CareerTreeView — renders the career tree as an interactive graph.
 * Uses @xyflow/react (React Flow) for node/edge rendering.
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

import type { CareerTree } from "../types";

interface Props {
  tree: CareerTree;
  onNodeClick: (nodeId: string) => void;
}

export default function CareerTreeView({ tree, onNodeClick }: Props) {
  // Convert our CareerTree data model into React Flow nodes/edges
  const flowNodes: Node[] = useMemo(
    () =>
      tree.nodes.map((n, i) => ({
        id: n.id,
        data: { label: n.label },
        position: { x: i * 200, y: tree.edges.filter((e) => e.target === n.id).length === 0 ? 0 : 100 * i },
        // Positions will be improved with a layout algorithm later
      })),
    [tree]
  );

  const flowEdges: Edge[] = useMemo(
    () =>
      tree.edges.map((e) => ({
        id: `${e.source}-${e.target}`,
        source: e.source,
        target: e.target,
      })),
    [tree]
  );

  const handleNodeClick: NodeMouseHandler = useCallback(
    (_event, node) => {
      onNodeClick(node.id);
    },
    [onNodeClick]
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
