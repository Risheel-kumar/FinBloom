// frontend/pages/Chat.tsx
import React, { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { startChat, streamMessage } from "../services/geminiService";

type Message = { id: string; sender: "user" | "ai"; text: string; ts: string };

const Chat: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const chatRef = useRef<any>(null);
  const endRef = useRef<HTMLDivElement | null>(null);
  const { id: chatIdFromParams } = useParams();

  // Determine chat ID (existing or new)
  const [chatId] = useState(() => chatIdFromParams || Date.now().toString());

  // ✅ Load existing chat if opened from history
  useEffect(() => {
    chatRef.current = startChat();
    const savedChats = JSON.parse(localStorage.getItem("finbloom_chats") || "{}");
    if (savedChats[chatId]) {
      console.log("📥 Loaded previous chat:", chatId);
      setMessages(savedChats[chatId]);
    }
  }, [chatId]);

  // Auto-scroll
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // ✅ Save current conversation to localStorage continuously
  const persistChat = (updatedMessages: Message[]) => {
    try {
      const allChats = JSON.parse(localStorage.getItem("finbloom_chats") || "{}");
      allChats[chatId] = updatedMessages;
      localStorage.setItem("finbloom_chats", JSON.stringify(allChats));
      console.log("💾 Chat saved:", chatId, updatedMessages.length, "messages");
    } catch (err) {
      console.error("❌ Failed to persist chat:", err);
    }
  };

  const sendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const text = input?.trim();
    if (!text) return;

    const userMsg: Message = {
      id: String(Date.now()),
      sender: "user",
      text,
      ts: new Date().toLocaleTimeString(),
    };
    setMessages((s) => {
      const newMsgs = [...s, userMsg];
      persistChat(newMsgs);
      return newMsgs;
    });
    setInput("");
    setLoading(true);

    const aiId = "ai-" + Date.now();
    setMessages((s) => {
      const newMsgs = [
        ...s,
        { id: aiId, sender: "ai", text: "⏳ FinBloom is thinking...", ts: new Date().toLocaleTimeString() },
      ];
      persistChat(newMsgs);
      return newMsgs;
    });

    let accumulated = "";

    try {
      const stream = await streamMessage(chatRef.current, { message: text });
      if (!stream || typeof stream[Symbol.asyncIterator] !== "function") {
        accumulated = "⚠️ Invalid response format from backend.";
      } else {
        for await (const chunk of stream) {
          const chunkText = typeof chunk?.text === "string" ? chunk.text : String(chunk);
          accumulated += chunkText;
          setMessages((prev) => {
            const updated = prev.map((m) =>
              m.id === aiId ? { ...m, text: accumulated } : m
            );
            persistChat(updated);
            return updated;
          });
        }
      }

      if (!accumulated.trim()) {
        accumulated = "⚠️ Agent returned no content.";
      }
    } catch (err) {
      console.error("sendMessage failed:", err);
      accumulated = "❌ Error fetching response.";
    } finally {
      setMessages((prev) => {
        const updated = prev.map((m) =>
          m.id === aiId ? { ...m, text: accumulated } : m
        );
        persistChat(updated);
        return updated;
      });
      setLoading(false);
    }

    // ✅ Also save/update summary for History page
    try {
      const history = JSON.parse(localStorage.getItem("finbloom_chat_history") || "[]");

      const summary = {
        id: chatId,
        title: messages.find((m) => m.sender === "user")?.text?.slice(0, 40) || "New Chat",
        lastMessage: accumulated || "(No response)",
        timestamp: new Date().toLocaleString(),
      };

      const existingIndex = history.findIndex((h: any) => h.id === chatId);
      if (existingIndex >= 0) {
        history[existingIndex] = summary;
      } else {
        history.unshift(summary);
      }

      localStorage.setItem("finbloom_chat_history", JSON.stringify(history));
      console.log("📚 Updated chat history summary:", summary);
    } catch (err) {
      console.error("Failed to save summary:", err);
    }
  };

  return (
    <div style={{ height: "100vh", display: "flex", flexDirection: "column" }}>
      <header style={{ padding: 12, borderBottom: "1px solid #ddd" }}>
        <h2>FinBloom — Chat</h2>
        <small style={{ color: "#777" }}>Chat ID: {chatId}</small>
      </header>

      <main style={{ flex: 1, overflowY: "auto", padding: 12 }}>
        {messages.length === 0 && (
          <div style={{ color: "#555", marginBottom: 12 }}>
            Ask the agent anything about finance. Type and press Enter.
          </div>
        )}

        {messages.map((m) => (
          <div
            key={m.id}
            style={{
              marginBottom: 8,
              display: "flex",
              flexDirection: m.sender === "user" ? "row-reverse" : "row",
            }}
          >
            <div
              style={{
                maxWidth: "80%",
                padding: 10,
                borderRadius: 8,
                background: m.sender === "user" ? "#0f766e" : "#f3f4f6",
                color: m.sender === "user" ? "white" : "black",
              }}
            >
              <div style={{ fontSize: 14, whiteSpace: "pre-wrap" }}>{m.text}</div>
              <div style={{ fontSize: 11, opacity: 0.6, marginTop: 6 }}>{m.ts}</div>
            </div>
          </div>
        ))}

        <div ref={endRef} />
      </main>

      <footer style={{ padding: 12, borderTop: "1px solid #ddd" }}>
        <form onSubmit={(e) => sendMessage(e)}>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message..."
            style={{ width: "80%", padding: 8 }}
            disabled={loading}
          />
          <button
            type="submit"
            style={{ padding: "8px 12px", marginLeft: 8 }}
            disabled={loading}
          >
            {loading ? "..." : "Send"}
          </button>
        </form>
      </footer>
    </div>
  );
};

export default Chat;
