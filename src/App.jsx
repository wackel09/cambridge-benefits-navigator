import { useState, useRef, useEffect } from "react";
import { detectPII } from "./piiDetection.js";
import { SYSTEM_PROMPT } from "./systemPrompt.js";

// ── Config ──

const API_URL = "https://api.anthropic.com/v1/messages";
const MODEL = "claude-sonnet-4-20250514";

const STARTERS = [
  "I'm struggling to pay my rent",
  "I need help finding a job",
  "I can't afford groceries",
  "I need health insurance",
  "I need help with childcare",
  "My heating bill is too high",
];

const GREETING =
  "Hi there! I'm here to help you find Cambridge city and Massachusetts state programs that can support you. There's a lot of help available, and I can walk you through it.\n\nWhat problem can I help you solve today?";

// ── Sub-components ──

function TypingDots() {
  return (
    <div style={{ display: "flex", gap: 5, padding: "4px 0" }}>
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          style={{
            width: 8,
            height: 8,
            borderRadius: "50%",
            background: "#A09383",
            animation: `dotBounce 1.2s ease-in-out ${i * 0.15}s infinite`,
          }}
        />
      ))}
    </div>
  );
}

function PIIWarning({ types, onDismiss }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "flex-start",
        marginBottom: 12,
        animation: "fadeUp 0.3s ease",
      }}
    >
      <div
        style={{
          width: 32,
          height: 32,
          borderRadius: 10,
          flexShrink: 0,
          background: "#C4432B",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 16,
          marginRight: 10,
          marginTop: 4,
        }}
      >
        🛡️
      </div>
      <div
        style={{
          maxWidth: "80%",
          padding: "14px 18px",
          borderRadius: "18px 18px 18px 4px",
          background: "#FEF6F4",
          border: "1.5px solid #E8B4AB",
          fontFamily: "'DM Sans', sans-serif",
          fontSize: 14,
          lineHeight: 1.6,
          color: "#6B2A1D",
        }}
      >
        <strong style={{ color: "#C4432B" }}>
          For your safety, that message was not sent.
        </strong>
        <br />
        <br />
        It looks like you included{" "}
        {types.length === 1
          ? `a ${types[0]}`
          : types
              .map((t, i) =>
                i === types.length - 1 ? `and ${t}` : `${t}, `
              )
              .join("")}
        . This tool doesn't need any personal identifying information to help
        you, and we want to keep your data safe.
        <br />
        <br />
        Please try again without including sensitive details like Social Security
        numbers, dates of birth, home addresses, bank info, or email addresses. I
        can still help you find the right programs!
        <div style={{ marginTop: 12 }}>
          <button
            onClick={onDismiss}
            style={{
              padding: "8px 18px",
              borderRadius: 8,
              border: "1.5px solid #E8B4AB",
              background: "#fff",
              fontFamily: "'DM Sans', sans-serif",
              fontSize: 13,
              fontWeight: 600,
              color: "#C4432B",
              cursor: "pointer",
            }}
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}

function Bubble({ msg }) {
  const isUser = msg.role === "user";
  const render = (text) => {
    const out = [];
    let k = 0;
    for (const line of text.split("\n")) {
      if (out.length > 0) out.push(<br key={`b${k++}`} />);
      const segs = [];
      let last = 0;
      const rx = /\*\*(.+?)\*\*/g;
      let m;
      while ((m = rx.exec(line)) !== null) {
        if (m.index > last)
          segs.push(
            <span key={k++}>{line.slice(last, m.index)}</span>
          );
        segs.push(
          <strong
            key={k++}
            style={{ color: isUser ? "#fff" : "#2D5A3D" }}
          >
            {m[1]}
          </strong>
        );
        last = rx.lastIndex;
      }
      if (last < line.length)
        segs.push(<span key={k++}>{line.slice(last)}</span>);
      if (!segs.length) segs.push(<span key={k++}>{line}</span>);
      out.push(<span key={`l${k++}`}>{segs}</span>);
    }
    return out;
  };

  return (
    <div
      style={{
        display: "flex",
        justifyContent: isUser ? "flex-end" : "flex-start",
        marginBottom: 12,
        animation: "fadeUp 0.3s ease",
      }}
    >
      {!isUser && (
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: 10,
            flexShrink: 0,
            background: "#2D5A3D",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 16,
            marginRight: 10,
            marginTop: 4,
          }}
        >
          🏛
        </div>
      )}
      <div
        style={{
          maxWidth: "80%",
          padding: "14px 18px",
          borderRadius: isUser
            ? "18px 18px 4px 18px"
            : "18px 18px 18px 4px",
          background: isUser
            ? "linear-gradient(135deg, #2D5A3D, #3A6B4F)"
            : "#FDFBF8",
          color: isUser ? "#fff" : "#3A3024",
          fontFamily: "'DM Sans', sans-serif",
          fontSize: 15,
          lineHeight: 1.6,
          border: isUser ? "none" : "1px solid #E8E0D4",
          boxShadow: isUser
            ? "0 2px 8px rgba(45,90,61,0.15)"
            : "0 1px 4px rgba(0,0,0,0.04)",
        }}
      >
        {render(msg.content)}
      </div>
    </div>
  );
}

// ── Main App ──

export default function App() {
  const [messages, setMessages] = useState([
    { role: "assistant", content: GREETING },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [showStarters, setShowStarters] = useState(true);
  const [piiWarning, setPiiWarning] = useState(null);
  const endRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, piiWarning]);

  const send = async (text) => {
    const t = (text || "").trim();
    if (!t || loading) return;

    // PII Check — block before sending
    const piiFound = detectPII(t);
    if (piiFound.length > 0) {
      setPiiWarning(piiFound);
      setInput("");
      return;
    }

    setPiiWarning(null);
    const userMsg = { role: "user", content: t };
    const next = [...messages, userMsg];
    setMessages(next);
    setInput("");
    setShowStarters(false);
    setLoading(true);

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: MODEL,
          max_tokens: 1000,
          system: SYSTEM_PROMPT,
          messages: next.map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });
      const data = await res.json();
      const reply =
        data.content
          ?.filter((b) => b.type === "text")
          .map((b) => b.text)
          .join("\n") ||
        "I'm sorry, I had trouble with that. Could you try again?";
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: reply },
      ]);
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "I'm sorry, I'm having trouble connecting right now. Please try again in a moment.",
        },
      ]);
    } finally {
      setLoading(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send(input);
    }
  };

  const reset = () => {
    setMessages([{ role: "assistant", content: GREETING }]);
    setShowStarters(true);
    setPiiWarning(null);
    setInput("");
  };

  return (
    <div
      style={{
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        background: "linear-gradient(180deg, #F5F0E8 0%, #EDE7DC 100%)",
        fontFamily: "'DM Sans', sans-serif",
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;500;600;700&family=DM+Sans:wght@300;400;500;600;700&display=swap');
        @keyframes fadeUp { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } }
        @keyframes dotBounce { 0%,60%,100% { transform:translateY(0); } 30% { transform:translateY(-6px); } }
        * { box-sizing:border-box; margin:0; padding:0; }
        body { margin:0; }
        input::placeholder { color:#A09383; }
        ::-webkit-scrollbar { width:6px; }
        ::-webkit-scrollbar-track { background:transparent; }
        ::-webkit-scrollbar-thumb { background:#D0C9BD; border-radius:3px; }
      `}</style>

      {/* Header */}
      <div
        style={{
          padding: "16px 20px",
          background: "rgba(245,240,232,0.95)",
          backdropFilter: "blur(12px)",
          borderBottom: "1px solid #DDD5C8",
          display: "flex",
          alignItems: "center",
          gap: 12,
          flexShrink: 0,
        }}
      >
        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: 12,
            background: "linear-gradient(135deg, #2D5A3D, #3A6B4F)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 20,
            boxShadow: "0 2px 8px rgba(45,90,61,0.2)",
          }}
        >
          🏛️
        </div>
        <div style={{ flex: 1 }}>
          <div
            style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: 18,
              fontWeight: 700,
              color: "#2A2118",
              lineHeight: 1.2,
            }}
          >
            Cambridge Benefits Navigator
          </div>
          <div style={{ fontSize: 12, color: "#8B7D6B", marginTop: 1 }}>
            City & State Programs · Free · Confidential
          </div>
        </div>
        <button
          onClick={reset}
          style={{
            padding: "8px 14px",
            borderRadius: 8,
            border: "1.5px solid #DDD5C8",
            background: "#FDFBF8",
            fontFamily: "'DM Sans', sans-serif",
            fontSize: 12,
            fontWeight: 600,
            color: "#6B5E4F",
            cursor: "pointer",
          }}
        >
          New Chat
        </button>
      </div>

      {/* Messages */}
      <div
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "20px 16px 8px",
          maxWidth: 700,
          width: "100%",
          margin: "0 auto",
        }}
      >
        {messages.map((msg, i) => (
          <Bubble key={i} msg={msg} />
        ))}

        {loading && (
          <div
            style={{
              display: "flex",
              marginBottom: 12,
              animation: "fadeUp 0.3s ease",
            }}
          >
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 10,
                flexShrink: 0,
                background: "#2D5A3D",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 16,
                marginRight: 10,
                marginTop: 4,
              }}
            >
              🏛
            </div>
            <div
              style={{
                padding: "14px 18px",
                borderRadius: "18px 18px 18px 4px",
                background: "#FDFBF8",
                border: "1px solid #E8E0D4",
              }}
            >
              <TypingDots />
            </div>
          </div>
        )}

        {piiWarning && (
          <PIIWarning
            types={piiWarning}
            onDismiss={() => {
              setPiiWarning(null);
              setTimeout(() => inputRef.current?.focus(), 100);
            }}
          />
        )}

        {showStarters && messages.length <= 1 && !piiWarning && (
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 8,
              marginBottom: 12,
              animation: "fadeUp 0.4s ease",
              paddingLeft: 42,
            }}
          >
            {STARTERS.map((s, i) => (
              <button
                key={i}
                onClick={() => send(s)}
                style={{
                  padding: "8px 16px",
                  borderRadius: 20,
                  background: "#F5F0E8",
                  border: "1.5px solid #DDD5C8",
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: 13,
                  color: "#5A4E40",
                  cursor: "pointer",
                }}
              >
                {s}
              </button>
            ))}
          </div>
        )}

        <div ref={endRef} />
      </div>

      {/* Input */}
      <div
        style={{
          padding: "12px 16px 20px",
          background: "rgba(245,240,232,0.95)",
          backdropFilter: "blur(12px)",
          borderTop: "1px solid #DDD5C8",
          flexShrink: 0,
        }}
      >
        <div
          style={{
            maxWidth: 700,
            margin: "0 auto",
            display: "flex",
            gap: 10,
            alignItems: "center",
          }}
        >
          <div
            style={{
              flex: 1,
              background: "#FDFBF8",
              border: "2px solid #DDD5C8",
              borderRadius: 14,
              display: "flex",
              alignItems: "center",
              padding: "0 4px 0 16px",
            }}
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder="Type your message..."
              disabled={loading}
              style={{
                flex: 1,
                border: "none",
                outline: "none",
                background: "none",
                fontFamily: "'DM Sans', sans-serif",
                fontSize: 15,
                color: "#2A2118",
                padding: "14px 0",
              }}
            />
            <button
              onClick={() => send(input)}
              disabled={loading || !input.trim()}
              style={{
                width: 40,
                height: 40,
                borderRadius: 10,
                border: "none",
                background:
                  input.trim() && !loading ? "#2D5A3D" : "#E0D8CC",
                cursor:
                  input.trim() && !loading ? "pointer" : "default",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke={
                  input.trim() && !loading ? "#fff" : "#A09383"
                }
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </button>
          </div>
        </div>
        <div
          style={{
            maxWidth: 700,
            margin: "8px auto 0",
            textAlign: "center",
            fontSize: 11,
            color: "#A09383",
          }}
        >
          🛡️ Your privacy matters — this tool never stores your data and
          blocks sensitive info from being sent.
        </div>
      </div>
    </div>
  );
}
