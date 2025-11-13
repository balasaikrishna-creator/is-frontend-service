import { useEffect, useRef, useState } from "react";
import { chatMessage, type ChatResponse } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { useNavigate } from "react-router-dom";

type Message = { role: "user" | "assistant"; text: string };

export default function AIChat() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", text: "Hi! How can I help you with your booking today?" },
  ]);
  const [input, setInput] = useState("");
  const [sessionId, setSessionId] = useState<string | undefined>(undefined);
  const [lastRecs, setLastRecs] = useState<ChatResponse["recommendations"]>([]);
  const [sending, setSending] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();
  const bodyRef = useRef<HTMLDivElement | null>(null);

  async function send(customText?: string) {
    const textToSend = (customText ?? input).trim();
    if (!textToSend) return;
    setMessages((prev) => [...prev, { role: "user" as const, text: textToSend }]);
    if (!customText) setInput("");
    try {
      setSending(true);
      const res = await chatMessage({ user_id: user?.id, session_id: sessionId, message: textToSend });
      setSessionId(res.session_id);
      setLastRecs(res.recommendations || []);
      const reply = res.response || "(No response)";
      setMessages((m) => [...m, { role: "assistant" as const, text: reply }]);
    } catch (e: any) {
      const err = e?.response?.data?.detail || e?.message || "Chat failed";
      setMessages((m) => [...m, { role: "assistant" as const, text: String(err) }]);
    } finally {
      setSending(false);
    }
  }

  // Auto-scroll to bottom on new messages or recs
  useEffect(() => {
    const el = bodyRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [messages, lastRecs, open]);

  function endSession() {
    setOpen(false);
    setSessionId(undefined);
    setLastRecs([]);
    setMessages([{ role: 'assistant', text: 'Hi! How can I help you with your booking today?' }]);
  }

  return (
    <>
      <button className="chat-fab" aria-label="Open AI chat" onClick={() => setOpen((v) => !v)}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 3a9 9 0 019 9 9 9 0 01-9 9H6l-3 3v-6a9 9 0 019-9z" stroke="white" strokeWidth="1.75" strokeLinejoin="round"/>
        </svg>
      </button>
      {open && (
        <div className="chat-window">
          <div className="chat-header">
            <div style={{ fontWeight: 700 }}>AI Assistant</div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button className="modal-close" title="Minimize" onClick={() => setOpen(false)}>-</button>
              <button className="modal-close" title="End session" onClick={endSession}>×</button>
            </div>
          </div>
          <div className="chat-body" ref={bodyRef}>
            {messages.map((m, idx) => (
              <div
                key={idx}
                className="msg"
                style={{ opacity: m.role === "assistant" ? 1 : 0.95, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', lineHeight: 1.35 }}
              >
                {m.text}
              </div>
            ))}
            {lastRecs && lastRecs.length > 0 && (
              <div style={{ display: 'grid', gap: 8 }}>
                {lastRecs.map((h: any) => (
                  <div key={h.id} className="card" style={{ cursor: 'pointer' }} onClick={() => { navigate(`/hotels/${h.id}/rooms`); }}>
                    <div className="card-body">
                      <div className="card-title-row">
                        <span className="card-title">{h.name}</span>
                        <span className="muted-text">{h.city} • {h.rating?.toFixed ? h.rating.toFixed(1) : h.rating}★</span>
                      </div>
                      <div className="card-meta">{h.price_range}</div>
                      {h.description && <div className="card-meta">{h.description}</div>}
                      <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
                        <button
                          className="icon-btn"
                          onClick={(e) => { e.stopPropagation(); send(`show rooms at "${h.name}"`); }}
                          disabled={sending}
                          title={`Show rooms at ${h.name}`}
                        >
                          Show rooms
                        </button>
                        <button
                          className="icon-btn"
                          onClick={(e) => { e.stopPropagation(); send(`details about "${h.name}"`); }}
                          disabled={sending}
                          title={`Show details for ${h.name}`}
                        >
                          Details
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
                {/* Per-card chips added above; removed global chips to avoid ambiguity */}
              </div>
            )}
          </div>
          <div className="chat-input">
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type a message..." onKeyDown={(e) => { if (e.key === 'Enter' && !sending) send(); }} />
            <button onClick={() => send()} disabled={sending}>{sending ? 'Sending...' : 'Send'}</button>
          </div>
        </div>
      )}
    </>
  );
}
