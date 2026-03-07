import { useState } from "react";
import type { UserProfile, CareerTree, NodeDetails } from "./types";
import { generateTree, getNodeDetails } from "./api";
import ProfileForm from "./components/ProfileForm";
import CareerTreeView from "./components/CareerTreeView";
import NodePanel from "./components/NodePanel";
import ChatPanel from "./components/ChatPanel";
import "./App.css";

function App() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [tree, setTree] = useState<CareerTree | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [nodeDetails, setNodeDetails] = useState<NodeDetails | null>(null);
  const [treeLoading, setTreeLoading] = useState(false);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const handleProfileSubmit = async (p: UserProfile) => {
    setProfile(p);
    setTreeLoading(true);
    setTree(null);
    setNodeDetails(null);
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

  const handleNodeClick = async (nodeId: string) => {
    if (!profile) return;
    setSelectedNodeId(nodeId);
    setDetailsLoading(true);
    try {
      const res = await getNodeDetails({ node_id: nodeId, profile });
      setNodeDetails(res.details);
    } catch (err) {
      console.error("Failed to load node details:", err);
    } finally {
      setDetailsLoading(false);
    }
  };

  return (
    <div className="app">
      <h1>Career Path Explorer</h1>

      {!tree && (
        <ProfileForm onSubmit={handleProfileSubmit} loading={treeLoading} />
      )}

      {treeLoading && <p>Generating your career tree…</p>}

      {tree && (
        <div className="explorer-layout">
          <div className="tree-container">
            <CareerTreeView tree={tree} onNodeClick={handleNodeClick} />
          </div>
          <div className="side-panels">
            <NodePanel details={nodeDetails} loading={detailsLoading} />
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
