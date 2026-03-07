/**
 * ChatPanel — conversational AI assistant for career questions.
 * Maintains message history and sends context (profile + selected node) with each message.
 */

import { useState } from "react";
import type { ChatMessage, UserProfile } from "../types";
import { sendChatMessage } from "../api";

interface Props {
  profile: UserProfile;
  currentNodeId: string | null;
}

export default function ChatPanel({ profile, currentNodeId }: Props) {
  const [history, setHistory] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg: ChatMessage = { role: "user", content: input };
    const updatedHistory = [...history, userMsg];
    setHistory(updatedHistory);
    setInput("");
    setLoading(true);

    try {
      const res = await sendChatMessage({
        message: input,
        profile,
        current_node_id: currentNodeId,
        history: updatedHistory,
      });
      setHistory([...updatedHistory, { role: "assistant", content: res.reply }]);
    } catch {
      setHistory([
        ...updatedHistory,
        { role: "assistant", content: "Sorry, something went wrong." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="chat-panel">
      <h3>Career Assistant</h3>
      <div className="chat-messages">
        {history.map((msg, i) => (
          <div key={i} className={`chat-msg chat-msg-${msg.role}`}>
            <strong>{msg.role === "user" ? "You" : "Assistant"}:</strong>{" "}
            {msg.content}
          </div>
        ))}
        {loading && <div className="chat-msg">Thinking…</div>}
      </div>
      <div className="chat-input">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          placeholder="Ask about this career path…"
          disabled={loading}
        />
        <button onClick={handleSend} disabled={loading || !input.trim()}>
          Send
        </button>
      </div>
    </div>
  );
}
