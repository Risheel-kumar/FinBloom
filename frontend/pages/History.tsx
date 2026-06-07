import React, { useEffect, useState } from "react";
import Card from "../components/ui/Card";
import { ICONS } from "../constants";
import { useNavigate } from "react-router-dom";

interface ChatThread {
  id: string;
  title: string;
  lastMessage: string;
  timestamp: string;
}

const History: React.FC = () => {
  const [chatHistory, setChatHistory] = useState<ChatThread[]>([]);
  const navigate = useNavigate();

  const loadHistory = () => {
    try {
      const raw = localStorage.getItem("finbloom_chat_history");
      const parsed: ChatThread[] = raw ? JSON.parse(raw) : [];
      if (Array.isArray(parsed) && parsed.length > 0) {
        console.log("📜 Loaded chat history:", parsed);
        setChatHistory(parsed);
      } else {
        console.log("⚠️ Skipping empty reload, preserving existing history.");
      }
    } catch (err) {
      console.error("❌ Error loading history:", err);
    }
  };

  useEffect(() => {
    loadHistory();

    // Debounce reload on focus
    let timeout: NodeJS.Timeout | null = null;
    const handleFocus = () => {
      if (timeout) clearTimeout(timeout);
      timeout = setTimeout(loadHistory, 500);
    };

    window.addEventListener("focus", handleFocus);
    return () => {
      window.removeEventListener("focus", handleFocus);
      if (timeout) clearTimeout(timeout);
    };
  }, []);
  const deleteChat = (id: string) => {
  if (!window.confirm("Delete this chat?")) return;

  // Remove from summary
  const updated = chatHistory.filter((c) => c.id !== id);
  setChatHistory(updated);
  localStorage.setItem("finbloom_chat_history", JSON.stringify(updated));

  // Remove from full chat storage
  const allChats = JSON.parse(localStorage.getItem("finbloom_chats") || "{}");
  delete allChats[id];
  localStorage.setItem("finbloom_chats", JSON.stringify(allChats));

  console.log("🗑️ Deleted chat:", id);
};


  const renameChat = (id: string) => {
    const newTitle = prompt("Enter new chat name:");
    if (!newTitle) return;
    const updated = chatHistory.map((c) =>
      c.id === id ? { ...c, title: newTitle } : c
    );
    setChatHistory(updated);
    localStorage.setItem("finbloom_chat_history", JSON.stringify(updated));
  };

  const openChat = (id: string) => {
    navigate(`/chat/${id}`);
  };

  const manualRefresh = () => {
    console.log("🔄 Manually reloading chat history...");
    loadHistory();
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-slate-dark dark:text-brand-white">
          Chat History
        </h1>
        <button
          onClick={manualRefresh}
          className="px-3 py-1.5 rounded-lg bg-emerald-green text-white text-sm hover:bg-emerald-green/90"
        >
          Refresh
        </button>
      </div>

      {chatHistory.length === 0 ? (
        <p className="text-slate-dark dark:text-slate-light">
          No chat history found.
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {chatHistory.map((chat) => (
            <Card key={chat.id} className="flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-dark dark:text-brand-white mb-2">
                  {chat.title}
                </h3>
                <p className="text-sm text-slate-dark dark:text-slate-light italic line-clamp-2">
                  "{chat.lastMessage}"
                </p>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700 flex justify-between items-center">
                <span className="text-xs text-slate-dark dark:text-slate-light">
                  {chat.timestamp}
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => renameChat(chat.id)}
                    className="p-2 text-blue-500 hover:bg-blue-500/10 rounded-full"
                    title="Rename"
                  >
                    {ICONS.edit}
                  </button>
                  <button
                    onClick={() => deleteChat(chat.id)}
                    className="p-2 text-red-500 hover:bg-red-500/10 rounded-full"
                    title="Delete"
                  >
                    {ICONS.trash}
                  </button>
                  <button
                    onClick={() => openChat(chat.id)}
                    className="py-1.5 px-3 bg-emerald-green text-white rounded-lg text-sm font-semibold hover:bg-emerald-green/90"
                    title="Reopen"
                  >
                    Reopen
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default History;
