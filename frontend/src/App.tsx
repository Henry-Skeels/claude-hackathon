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
  const [nodeDetails, setNodeDetails] = useState<NodeDetails | null>(null);
  const [skillGap, setSkillGap] = useState<SkillGap | null>(null);
  const [treeLoading, setTreeLoading] = useState(false);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [skillGapLoading, setSkillGapLoading] = useState(false);
  const [expandingNodeId, setExpandingNodeId] = useState<string | null>(null);
  const [expandedNodeIds, setExpandedNodeIds] = useState<Set<string>>(new Set());

  const handleProfileSubmit = async (p: UserProfile) => {
    setProfile(p);
    setTreeLoading(true);
    setTree(null);
    setNodeDetails(null);
    setSkillGap(null);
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

  const handleNodeClick = async (nodeId: string) => {
    if (!profile) return;
    setSelectedNodeId(nodeId);
    setDetailsLoading(true);
    setSkillGapLoading(true);

    // Fetch node details and skill gap in parallel
    const detailsPromise = getNodeDetails({ node_id: nodeId, profile })
      .then((res) => setNodeDetails(res.details))
      .catch((err) => console.error("Failed to load node details:", err))
      .finally(() => setDetailsLoading(false));

    const gapPromise = getSkillGap({ node_id: nodeId, profile })
      .then((res) => setSkillGap(res.gap))
      .catch((err) => console.error("Failed to load skill gap:", err))
      .finally(() => setSkillGapLoading(false));

    await Promise.all([detailsPromise, gapPromise]);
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
            <NodePanel details={nodeDetails} loading={detailsLoading} />
            <SkillGapPanel gap={skillGap} loading={skillGapLoading} />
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
