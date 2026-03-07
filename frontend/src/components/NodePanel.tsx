/**
 * NodePanel — displays detailed information about a selected career node.
 * Shows description, responsibilities, key skills, progression, employers.
 * Includes an "Explore Further" button to expand the node into deeper branches.
 */

import type { NodeDetails } from "../types";

interface Props {
  details: NodeDetails | null;
  loading?: boolean;
  onExpand?: () => void;
  expanding?: boolean;
  expanded?: boolean;
  onExpandMore?: () => void;
  expandingMore?: boolean;
  childCount?: number;
}

export default function NodePanel({ details, loading, onExpand, expanding, expanded, onExpandMore, expandingMore, childCount }: Props) {
  if (loading) return <div className="node-panel">Loading details…</div>;
  if (!details) return <div className="node-panel">Click a node to see details.</div>;

  return (
    <div className="node-panel">
      <h3>{details.label}</h3>
      <p>{details.description}</p>

      <h4>Responsibilities</h4>
      <ul>
        {details.responsibilities.map((r, i) => (
          <li key={i}>{r}</li>
        ))}
      </ul>

      <h4>Key Skills</h4>
      <ul>
        {details.key_skills.map((s, i) => (
          <li key={i}>{s}</li>
        ))}
      </ul>

      <h4>Career Progression</h4>
      <ul>
        {details.career_progression.map((p, i) => (
          <li key={i}>{p}</li>
        ))}
      </ul>

      <h4>Example Employers</h4>
      <ul>
        {details.example_employers.map((e, i) => (
          <li key={i}>{e}</li>
        ))}
      </ul>

      {onExpand && (
        <button
          onClick={onExpand}
          disabled={expanding || expanded}
          style={{
            width: "100%",
            marginTop: 16,
            padding: "10px 16px",
            border: "none",
            borderRadius: 8,
            fontSize: 14,
            fontWeight: 600,
            cursor: expanding || expanded ? "default" : "pointer",
            background: expanded ? "#dafbe1" : expanding ? "#eef2ff" : "#2563eb",
            color: expanded ? "#116329" : expanding ? "#6366f1" : "white",
            transition: "all 0.2s",
          }}
        >
          {expanding ? "Exploring…" : expanded ? "Explored ✓" : "Explore Further"}
        </button>
      )}

      {expanded && onExpand && (
        <button
          onClick={childCount !== undefined && childCount < 10 ? onExpandMore : undefined}
          disabled={expandingMore || childCount === undefined || childCount >= 10}
          style={{
            width: "100%",
            marginTop: 6,
            padding: "8px 14px",
            border: "none",
            borderRadius: 8,
            fontSize: 13,
            fontWeight: 600,
            cursor: expandingMore || !childCount || childCount >= 10 ? "default" : "pointer",
            background: childCount !== undefined && childCount >= 10 ? "#f5f5f5" : expandingMore ? "#eef2ff" : "#f0f4ff",
            color: childCount !== undefined && childCount >= 10 ? "#999" : expandingMore ? "#6366f1" : "#2563eb",
            transition: "all 0.2s",
          }}
        >
          {expandingMore
            ? "Generating…"
            : childCount !== undefined && childCount >= 10
            ? "Max options reached (10)"
            : `Generate More Options (${childCount ?? 0}/10)`}
        </button>
      )}
    </div>
  );
}
