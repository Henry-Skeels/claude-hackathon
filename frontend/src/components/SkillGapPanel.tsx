/**
 * SkillGapPanel — displays skill gap analysis results for a selected career node.
 * Shows matching skills (green) and missing skills (red/orange) with clear indicators.
 */

import type { SkillGap } from "../types";

interface Props {
  gap: SkillGap | null;
  loading?: boolean;
}

const styles = {
  container: {
    background: "#ffffff",
    borderRadius: "12px",
    border: "1px solid #e2e8f0",
    padding: "24px",
    boxShadow: "0 1px 3px rgba(0, 0, 0, 0.08)",
  } as React.CSSProperties,

  title: {
    fontSize: "18px",
    fontWeight: 600,
    color: "#1a202c",
    margin: "0 0 20px 0",
    paddingBottom: "12px",
    borderBottom: "2px solid #e2e8f0",
  } as React.CSSProperties,

  placeholder: {
    color: "#a0aec0",
    fontSize: "14px",
    textAlign: "center" as const,
    padding: "32px 16px",
  } as React.CSSProperties,

  loadingWrapper: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "10px",
    color: "#718096",
    fontSize: "14px",
    padding: "32px 16px",
  } as React.CSSProperties,

  spinner: {
    width: "18px",
    height: "18px",
    border: "2px solid #e2e8f0",
    borderTopColor: "#4299e1",
    borderRadius: "50%",
    animation: "spin 0.8s linear infinite",
  } as React.CSSProperties,

  section: {
    marginBottom: "20px",
  } as React.CSSProperties,

  sectionHeader: {
    fontSize: "13px",
    fontWeight: 600,
    textTransform: "uppercase" as const,
    letterSpacing: "0.05em",
    marginBottom: "10px",
  } as React.CSSProperties,

  matchingHeader: {
    color: "#276749",
  } as React.CSSProperties,

  missingHeader: {
    color: "#9c4221",
  } as React.CSSProperties,

  list: {
    listStyle: "none",
    margin: 0,
    padding: 0,
    display: "flex",
    flexDirection: "column" as const,
    gap: "6px",
  } as React.CSSProperties,

  badge: {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    padding: "6px 12px",
    borderRadius: "6px",
    fontSize: "14px",
    fontWeight: 500,
  } as React.CSSProperties,

  matchingBadge: {
    background: "#f0fff4",
    color: "#276749",
    border: "1px solid #c6f6d5",
  } as React.CSSProperties,

  missingBadge: {
    background: "#fffaf0",
    color: "#9c4221",
    border: "1px solid #feebc8",
  } as React.CSSProperties,

  indicator: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: "18px",
    height: "18px",
    borderRadius: "50%",
    fontSize: "11px",
    fontWeight: 700,
    flexShrink: 0,
  } as React.CSSProperties,

  matchingIndicator: {
    background: "#c6f6d5",
    color: "#22543d",
  } as React.CSSProperties,

  missingIndicator: {
    background: "#feebc8",
    color: "#9c4221",
  } as React.CSSProperties,

  summary: {
    display: "flex",
    gap: "12px",
    marginBottom: "20px",
  } as React.CSSProperties,

  summaryCard: {
    flex: 1,
    padding: "12px",
    borderRadius: "8px",
    textAlign: "center" as const,
  } as React.CSSProperties,

  summaryMatchCard: {
    background: "#f0fff4",
    border: "1px solid #c6f6d5",
  } as React.CSSProperties,

  summaryMissCard: {
    background: "#fffaf0",
    border: "1px solid #feebc8",
  } as React.CSSProperties,

  summaryNumber: {
    fontSize: "24px",
    fontWeight: 700,
    lineHeight: 1,
    marginBottom: "4px",
  } as React.CSSProperties,

  summaryLabel: {
    fontSize: "11px",
    fontWeight: 600,
    textTransform: "uppercase" as const,
    letterSpacing: "0.05em",
  } as React.CSSProperties,

  emptyMessage: {
    color: "#a0aec0",
    fontSize: "13px",
    fontStyle: "italic",
    padding: "4px 0",
  } as React.CSSProperties,
};

// Inline keyframes for the spinner animation
const spinnerKeyframes = `
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
`;

export default function SkillGapPanel({ gap, loading }: Props) {
  if (loading) {
    return (
      <div style={styles.container}>
        <style>{spinnerKeyframes}</style>
        <h3 style={styles.title}>Skill Gap Analysis</h3>
        <div style={styles.loadingWrapper}>
          <div style={styles.spinner} />
          <span>Analyzing skills...</span>
        </div>
      </div>
    );
  }

  if (!gap) {
    return (
      <div style={styles.container}>
        <h3 style={styles.title}>Skill Gap Analysis</h3>
        <p style={styles.placeholder}>Select a node to see skill analysis</p>
      </div>
    );
  }

  const totalSkills = gap.matching_skills.length + gap.missing_skills.length;
  const matchPercent = totalSkills > 0
    ? Math.round((gap.matching_skills.length / totalSkills) * 100)
    : 0;

  return (
    <div style={styles.container}>
      <h3 style={styles.title}>Skill Gap Analysis</h3>

      {/* Summary counters */}
      <div style={styles.summary}>
        <div style={{ ...styles.summaryCard, ...styles.summaryMatchCard }}>
          <div style={{ ...styles.summaryNumber, color: "#276749" }}>
            {gap.matching_skills.length}
          </div>
          <div style={{ ...styles.summaryLabel, color: "#276749" }}>
            Matching ({matchPercent}%)
          </div>
        </div>
        <div style={{ ...styles.summaryCard, ...styles.summaryMissCard }}>
          <div style={{ ...styles.summaryNumber, color: "#9c4221" }}>
            {gap.missing_skills.length}
          </div>
          <div style={{ ...styles.summaryLabel, color: "#9c4221" }}>
            To Develop
          </div>
        </div>
      </div>

      {/* Matching skills */}
      <div style={styles.section}>
        <div style={{ ...styles.sectionHeader, ...styles.matchingHeader }}>
          Skills You Have
        </div>
        {gap.matching_skills.length === 0 ? (
          <p style={styles.emptyMessage}>No matching skills identified</p>
        ) : (
          <ul style={styles.list}>
            {gap.matching_skills.map((skill, i) => (
              <li key={i}>
                <span style={{ ...styles.badge, ...styles.matchingBadge }}>
                  <span
                    style={{
                      ...styles.indicator,
                      ...styles.matchingIndicator,
                    }}
                  >
                    &#x2713;
                  </span>
                  {skill}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Missing skills */}
      <div style={{ ...styles.section, marginBottom: 0 }}>
        <div style={{ ...styles.sectionHeader, ...styles.missingHeader }}>
          Skills to Develop
        </div>
        {gap.missing_skills.length === 0 ? (
          <p style={styles.emptyMessage}>No skill gaps identified</p>
        ) : (
          <ul style={styles.list}>
            {gap.missing_skills.map((skill, i) => (
              <li key={i}>
                <span style={{ ...styles.badge, ...styles.missingBadge }}>
                  <span
                    style={{
                      ...styles.indicator,
                      ...styles.missingIndicator,
                    }}
                  >
                    &#x2717;
                  </span>
                  {skill}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
