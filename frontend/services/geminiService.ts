// frontend/services/geminiService.ts
import axios from "axios";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

/**
 * startChat: returns a simple session object (synchronous) so chat ref is never null.
 */
export function startChat() {
  return { startedAt: Date.now() };
}

/**
 * streamMessage: call backend, log entire response, and return an async generator.
 * Always yields at least one chunk with string text.
 */
export async function streamMessage(_: any, { message, sources, location }: any) {
  const token = localStorage.getItem("finbloom_token");
  const headers: Record<string,string> = token ? { Authorization: `Bearer ${token}` } : {};

  try {
    console.debug("[geminiService] Sending message to backend:", message);
    const resp = await axios.post(
      `${API_BASE}/chat/send`,
      { message, selectedSources: sources || [], location: location || null },
      { headers, timeout: 20000 }
    );

    console.debug("[geminiService] Raw backend response:", resp?.data);

    const data = resp?.data || {};
    // Ensure text is a plain string
    let safeText = "⚠️ No text returned from backend.";
    if (typeof data.text === "string" && data.text.trim().length > 0) {
      safeText = data.text;
    } else if (data?.result && typeof data.result === "string") {
      safeText = data.result;
    } else if (data?.message && typeof data.message === "string") {
      safeText = data.message;
    }

    // Wrap as async generator (one chunk)
    async function* stream() {
      yield { text: safeText, candidates: [{ groundingMetadata: { groundingChunks: [] } }] };
    }

    return stream();
  } catch (err) {
    console.error("[geminiService] Error calling backend /chat/send:", err);
    async function* stream() {
      yield { text: "❌ Backend error: could not get response. See console." };
    }
    return stream();
  }
}
