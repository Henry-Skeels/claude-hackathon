import { useState } from "react";
import type { UserProfile, CareerTree, NodeDetails, SkillGap } from "./types";
import { generateTree, getNodeDetails, getSkillGap, expandNode } from "./api";
import ProfileForm from "./components/ProfileForm";
import CareerTreeView from "./components/CareerTreeView";
import NodePanel from "./components/NodePanel";
import ChatPanel from "./components/ChatPanel";
import SkillGapPanel from "./components/SkillGapPanel";
import "./App.css";

function App() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [tree, setTree] = useState<CareerTree | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [detailsCache, setDetailsCache] = useState<Record<string, NodeDetails>>({});
  const [gapCache, setGapCache] = useState<Record<string, SkillGap>>({});
  const [treeLoading, setTreeLoading] = useState(false);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [skillGapLoading, setSkillGapLoading] = useState(false);
  const [expandingNodeId, setExpandingNodeId] = useState<string | null>(null);
  const [expandedNodeIds, setExpandedNodeIds] = useState<Set<string>>(new Set());
  const [expandingMoreNodeId, setExpandingMoreNodeId] = useState<string | null>(null);

  const handleProfileSubmit = async (p: UserProfile) => {
    setProfile(p);
    setTreeLoading(true);
    setTree(null);
    setDetailsCache({});
    setGapCache({});
    setSelectedNodeId(null);
    try {
      const res = await generateTree({ profile: p });
      setTree(res.tree);
    } catch (err) {
      console.error("Failed to generate tree:", err);
    } finally {
      setTreeLoading(false);
    }
  };

  const handleExpandNode = async (nodeId: string) => {
    if (!profile || !tree) return;
    const node = tree.nodes.find((n: import("./types").CareerNode) => n.id === nodeId);
    if (!node) return;
    setExpandingNodeId(nodeId);
    try {
      const res = await expandNode({
        node_id: node.id,
        node_label: node.label,
        node_type: node.type,
        profile,
      });
      setTree((prev: CareerTree | null) =>
        prev
          ? { nodes: [...prev.nodes, ...res.nodes], edges: [...prev.edges, ...res.edges] }
          : prev
      );
      setExpandedNodeIds((prev: Set<string>) => new Set(prev).add(nodeId));
    } catch (err) {
      console.error("Failed to expand node:", err);
    } finally {
      setExpandingNodeId(null);
    }
  };

  const handleExpandMoreNode = async (nodeId: string) => {
    if (!profile || !tree) return;
    const node = tree.nodes.find((n: import("./types").CareerNode) => n.id === nodeId);
    if (!node) return;
    setExpandingMoreNodeId(nodeId);
    const existingChildIds = tree.edges
      .filter((e: import("./types").CareerEdge) => e.source === nodeId)
      .map((e: import("./types").CareerEdge) => e.target);
    try {
      const res = await expandNode({
        node_id: node.id,
        node_label: node.label,
        node_type: node.type,
        profile,
        existing_child_ids: existingChildIds,
      });
      setTree((prev: CareerTree | null) =>
        prev
          ? { nodes: [...prev.nodes, ...res.nodes], edges: [...prev.edges, ...res.edges] }
          : prev
      );
    } catch (err) {
      console.error("Failed to expand more:", err);
    } finally {
      setExpandingMoreNodeId(null);
    }
  };

  const handleNodeClick = async (nodeId: string) => {
    if (!profile) return;
    setSelectedNodeId(nodeId);

    // Skip API calls if we already have cached results for this node
    const hasDetails = nodeId in detailsCache;
    const hasGap = nodeId in gapCache;
    if (hasDetails && hasGap) return;

    if (!hasDetails) setDetailsLoading(true);
    if (!hasGap) setSkillGapLoading(true);

    const promises: Promise<void>[] = [];

    if (!hasDetails) {
      promises.push(
        getNodeDetails({ node_id: nodeId, profile })
          .then((res) => setDetailsCache((prev: Record<string, NodeDetails>) => ({ ...prev, [nodeId]: res.details })))
          .catch((err) => console.error("Failed to load node details:", err))
          .finally(() => setDetailsLoading(false))
      );
    }

    if (!hasGap) {
      promises.push(
        getSkillGap({ node_id: nodeId, profile })
          .then((res) => setGapCache((prev: Record<string, SkillGap>) => ({ ...prev, [nodeId]: res.gap })))
          .catch((err) => console.error("Failed to load skill gap:", err))
          .finally(() => setSkillGapLoading(false))
      );
    }

    await Promise.all(promises);
  };

  return (
    <div className="app">
      <h1 className="app-title">Career Path Explorer</h1>

      {!tree && !treeLoading && (
        <ProfileForm onSubmit={handleProfileSubmit} loading={treeLoading} />
      )}

      {treeLoading && (
        <div className="loading-overlay">
          <div className="loading-spinner" />
          <p>Generating your career tree...</p>
        </div>
      )}

      {tree && (
        <div className="explorer-layout">
          <div className="tree-container">
            <CareerTreeView tree={tree} onNodeClick={handleNodeClick} />
          </div>
          <div className="side-panels">
            <NodePanel
              details={selectedNodeId ? detailsCache[selectedNodeId] ?? null : null}
              loading={detailsLoading}
              onExpand={(() => {
                if (!selectedNodeId) return undefined;
                const n = tree.nodes.find((n: import("./types").CareerNode) => n.id === selectedNodeId);
                if (!n || n.type === "root" || n.type === "specialisation") return undefined;
                return () => handleExpandNode(selectedNodeId);
              })()}
              expanding={selectedNodeId === expandingNodeId}
              expanded={selectedNodeId ? expandedNodeIds.has(selectedNodeId) : false}
              onExpandMore={selectedNodeId ? () => handleExpandMoreNode(selectedNodeId) : undefined}
              expandingMore={selectedNodeId === expandingMoreNodeId}
              childCount={selectedNodeId ? tree.edges.filter((e: import("./types").CareerEdge) => e.source === selectedNodeId).length : undefined}
            />
            <SkillGapPanel gap={selectedNodeId ? gapCache[selectedNodeId] ?? null : null} loading={skillGapLoading} />
            {profile && (
              <ChatPanel profile={profile} currentNodeId={selectedNodeId} />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
