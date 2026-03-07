/**
 * ChatPanel — conversational AI assistant for career questions.
 * Maintains message history and sends context (profile + selected node) with each message.
 */

import { useState, useEffect, useRef } from "react";
import type { ChatMessage, UserProfile } from "../types";
import { sendChatMessage } from "../api";
import "./ChatPanel.css";

interface Props {
  profile: UserProfile;
  currentNodeId: string | null;
}

const SUGGESTIONS = [
  "What careers match my skills?",
  "How do I break into this field?",
  "What skills should I learn next?",
];

export default function ChatPanel({ profile, currentNodeId }: Props) {
  const [history, setHistory] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when messages change or loading state changes
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [history, loading]);

  const handleSend = async (text?: string) => {
    const message = text ?? input;
    if (!message.trim()) return;

    const userMsg: ChatMessage = { role: "user", content: message };
    const updatedHistory = [...history, userMsg];
    setHistory(updatedHistory);
    setInput("");
    setLoading(true);

    try {
      const res = await sendChatMessage({
        message,
        profile,
        current_node_id: currentNodeId,
        history: updatedHistory,
      });
      setHistory([...updatedHistory, { role: "assistant", content: res.reply }]);
    } catch {
      setHistory([
        ...updatedHistory,
        { role: "assistant", content: "Sorry, something went wrong. Please try again." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const isEmpty = history.length === 0 && !loading;

  return (
    <div className="chat-panel">
      {/* Header */}
      <div className="chat-panel__header">
        <div className="chat-panel__header-icon" aria-hidden="true">
          &#x2728;
        </div>
        <div>
          <h3>Career Assistant</h3>
          <span>AI-powered guidance</span>
        </div>
      </div>

      {/* Messages */}
      <div className="chat-panel__messages">
        {isEmpty && (
          <div className="chat-panel__empty">
            <div className="chat-panel__empty-icon" aria-hidden="true">
              &#x1F4AC;
            </div>
            <p>Ask me anything about career paths...</p>
            <p>
              I can help you explore roles, identify skill gaps, and plan your
              next career move.
            </p>
            <div className="chat-panel__suggestions">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  className="chat-panel__suggestion-btn"
                  onClick={() => handleSend(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {history.map((msg, i) => (
          <div
            key={i}
            className={`chat-panel__row chat-panel__row--${msg.role}`}
          >
            <div className="chat-panel__label">
              {msg.role === "user" ? "You" : "Assistant"}
            </div>
            <div className="chat-panel__bubble">{msg.content}</div>
          </div>
        ))}

        {loading && (
          <div className="chat-panel__loading-row">
            <div className="chat-panel__loading-label">Assistant</div>
            <div className="chat-panel__loading-dots">
              <span className="chat-panel__loading-dot" />
              <span className="chat-panel__loading-dot" />
              <span className="chat-panel__loading-dot" />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="chat-panel__input-area">
        <input
          className="chat-panel__input"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          placeholder="Ask about this career path..."
          disabled={loading}
        />
        <button
          className="chat-panel__send-btn"
          onClick={() => handleSend()}
          disabled={loading || !input.trim()}
        >
          Send
        </button>
      </div>
    </div>
  );
}
