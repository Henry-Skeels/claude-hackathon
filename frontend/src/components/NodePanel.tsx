/**
 * NodePanel — displays detailed information about a selected career node.
 * Shows description, responsibilities, key skills, progression, employers.
 */

import type { NodeDetails } from "../types";

interface Props {
  details: NodeDetails | null;
  loading?: boolean;
}

export default function NodePanel({ details, loading }: Props) {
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
    </div>
  );
}
