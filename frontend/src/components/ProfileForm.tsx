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

  return (
    <form onSubmit={handleSubmit}>
      <h2>Your Profile</h2>

      <label>
        Degree / Field of Study
        <input
          type="text"
          value={degree}
          onChange={(e) => setDegree(e.target.value)}
          placeholder="e.g. Mechanical Engineering"
          required
        />
      </label>

      <label>
        Skills (comma-separated)
        <input
          type="text"
          value={skills}
          onChange={(e) => setSkills(e.target.value)}
          placeholder="e.g. Python, CAD, Data Analysis"
        />
      </label>

      <label>
        Interests (comma-separated)
        <input
          type="text"
          value={interests}
          onChange={(e) => setInterests(e.target.value)}
          placeholder="e.g. Robotics, Sustainability, AI"
        />
      </label>

      <label>
        Priorities (comma-separated, optional)
        <input
          type="text"
          value={priorities}
          onChange={(e) => setPriorities(e.target.value)}
          placeholder="e.g. Creativity, Remote work, High salary"
        />
      </label>

      <button type="submit" disabled={loading || !degree}>
        {loading ? "Generating…" : "Explore Careers"}
      </button>
    </form>
  );
}
