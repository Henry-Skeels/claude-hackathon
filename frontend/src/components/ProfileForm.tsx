/**
 * ProfileForm — collects degree, skills, interests, and priorities.
 * Calls onSubmit with a UserProfile when the user is ready to generate a tree.
 */

import { useState } from "react";
import type { UserProfile } from "../types";

interface Props {
  onSubmit: (profile: UserProfile) => void;
  loading?: boolean;
}

const styles = {
  card: {
    background: "#ffffff",
    borderRadius: "12px",
    border: "1px solid #e2e8f0",
    padding: "32px",
    boxShadow: "0 1px 3px rgba(0, 0, 0, 0.08)",
    maxWidth: "540px",
    margin: "0 auto",
  } as React.CSSProperties,

  header: {
    textAlign: "center" as const,
    marginBottom: "28px",
  } as React.CSSProperties,

  title: {
    fontSize: "22px",
    fontWeight: 700,
    color: "#1a202c",
    margin: "0 0 6px 0",
  } as React.CSSProperties,

  subtitle: {
    fontSize: "14px",
    color: "#718096",
    margin: 0,
  } as React.CSSProperties,

  fieldGroup: {
    marginBottom: "22px",
  } as React.CSSProperties,

  label: {
    display: "block",
    fontSize: "14px",
    fontWeight: 600,
    color: "#2d3748",
    marginBottom: "6px",
  } as React.CSSProperties,

  description: {
    display: "block",
    fontSize: "12px",
    color: "#a0aec0",
    marginBottom: "8px",
    lineHeight: 1.4,
  } as React.CSSProperties,

  input: {
    display: "block",
    width: "100%",
    padding: "10px 14px",
    fontSize: "14px",
    color: "#2d3748",
    background: "#f7fafc",
    border: "1px solid #e2e8f0",
    borderRadius: "8px",
    outline: "none",
    transition: "border-color 0.2s, box-shadow 0.2s",
    boxSizing: "border-box" as const,
  } as React.CSSProperties,

  required: {
    color: "#e53e3e",
    marginLeft: "2px",
  } as React.CSSProperties,

  optional: {
    fontWeight: 400,
    color: "#a0aec0",
    fontSize: "12px",
    marginLeft: "4px",
  } as React.CSSProperties,

  button: {
    display: "block",
    width: "100%",
    padding: "12px 24px",
    fontSize: "15px",
    fontWeight: 600,
    color: "#ffffff",
    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    transition: "opacity 0.2s, transform 0.1s",
    marginTop: "28px",
  } as React.CSSProperties,

  buttonDisabled: {
    opacity: 0.6,
    cursor: "not-allowed",
  } as React.CSSProperties,

  loadingDots: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
  } as React.CSSProperties,

  divider: {
    height: "1px",
    background: "#e2e8f0",
    border: "none",
    margin: "24px 0",
  } as React.CSSProperties,
};

export default function ProfileForm({ onSubmit, loading }: Props) {
  const [degree, setDegree] = useState("");
  const [skills, setSkills] = useState("");
  const [interests, setInterests] = useState("");
  const [priorities, setPriorities] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      degree,
      skills: skills.split(",").map((s) => s.trim()).filter(Boolean),
      interests: interests.split(",").map((s) => s.trim()).filter(Boolean),
      priorities: priorities.split(",").map((s) => s.trim()).filter(Boolean),
    });
  };

  const isDisabled = loading || !degree.trim();

  return (
    <form onSubmit={handleSubmit} style={styles.card}>
      <div style={styles.header}>
        <h2 style={styles.title}>Your Profile</h2>
        <p style={styles.subtitle}>
          Tell us about your background and we'll map out career paths for you.
        </p>
      </div>

      {/* Degree */}
      <div style={styles.fieldGroup}>
        <label style={styles.label}>
          Degree / Field of Study
          <span style={styles.required}>*</span>
        </label>
        <span style={styles.description}>
          Your current or completed area of study.
        </span>
        <input
          type="text"
          style={styles.input}
          value={degree}
          onChange={(e) => setDegree(e.target.value)}
          placeholder="e.g. Mechanical Engineering, Computer Science, Biology"
          required
        />
      </div>

      {/* Skills */}
      <div style={styles.fieldGroup}>
        <label style={styles.label}>
          Skills
          <span style={styles.optional}>(comma-separated)</span>
        </label>
        <span style={styles.description}>
          Technical and soft skills you've developed through coursework, projects, or work experience.
        </span>
        <input
          type="text"
          style={styles.input}
          value={skills}
          onChange={(e) => setSkills(e.target.value)}
          placeholder="e.g. Python, CAD, Data Analysis, Technical Writing"
        />
      </div>

      <hr style={styles.divider} />

      {/* Interests */}
      <div style={styles.fieldGroup}>
        <label style={styles.label}>
          Interests
          <span style={styles.optional}>(comma-separated)</span>
        </label>
        <span style={styles.description}>
          Topics, industries, or fields that excite you and you'd like to explore professionally.
        </span>
        <input
          type="text"
          style={styles.input}
          value={interests}
          onChange={(e) => setInterests(e.target.value)}
          placeholder="e.g. Robotics, Sustainability, AI, Healthcare"
        />
      </div>

      {/* Priorities */}
      <div style={styles.fieldGroup}>
        <label style={styles.label}>
          Priorities
          <span style={styles.optional}>(optional)</span>
        </label>
        <span style={styles.description}>
          What matters most to you in a career? This helps us tailor recommendations.
        </span>
        <input
          type="text"
          style={styles.input}
          value={priorities}
          onChange={(e) => setPriorities(e.target.value)}
          placeholder="e.g. Creativity, Remote work, High salary, Work-life balance"
        />
      </div>

      <button
        type="submit"
        disabled={isDisabled}
        style={{
          ...styles.button,
          ...(isDisabled ? styles.buttonDisabled : {}),
        }}
      >
        {loading ? "Generating..." : "Explore Careers"}
      </button>
    </form>
  );
}
