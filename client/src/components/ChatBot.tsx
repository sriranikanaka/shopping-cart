import { useState, useRef, useEffect } from "react";
import { MessageCircle, X, Send, Bot, Loader2, Trash2, Sparkles } from "lucide-react";
import { api } from "../lib/api";

interface Msg { role: "user" | "assistant"; content: string }

const QUICK_CHIPS = [
  "🔥 Today's deals",
  "👟 Shoes under ₹2000",
  "💻 Best electronics",
  "🎁 Gift ideas",
  "🚚 Shipping info",
  "↩️ Return policy",
  "💳 Payment options",
  "📦 Track my order",
];

const WELCOME = "👋 Hi! I'm **LuxeBot**, your smart shopping assistant at Luxe Market.\n\nI can help you find products, check deals, answer order questions and more. What are you looking for today?";

function renderText(text: string) {
  // Bold **text** → <strong>
  return text.split(/\*\*(.*?)\*\*/g).map((part, i) =>
    i % 2 === 1 ? <strong key={i}>{part}</strong> : <span key={i}>{part}</span>
  );
}

export default function ChatBot() {
  const [open, setOpen]       = useState(false);
  const [msgs, setMsgs]       = useState<Msg[]>([{ role: "assistant", content: WELCOME }]);
  const [input, setInput]     = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef             = useRef<HTMLDivElement>(null);
  const inputRef              = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs, loading]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 100);
  }, [open]);

  async function send(text?: string) {
    const message = (text || input).trim();
    if (!message || loading) return;
    const userMsg: Msg = { role: "user", content: message };
    setMsgs(m => [...m, userMsg]);
    setInput("");
    setLoading(true);
    try {
      const { reply } = await api.post("/ai/chat", {
        message,
        history: msgs.slice(-8).map(m => ({ role: m.role, content: m.content })),
      });
      setMsgs(m => [...m, { role: "assistant", content: reply }]);
    } catch {
      setMsgs(m => [...m, { role: "assistant", content: "Sorry, I'm having a little trouble right now. Please try again in a moment! 🙏" }]);
    } finally {
      setLoading(false);
    }
  }

  function clearChat() {
    setMsgs([{ role: "assistant", content: WELCOME }]);
  }

  const showChips = msgs.length <= 2;

  return (
    <>
      {/* ── Floating button ── */}
      <button
        onClick={() => setOpen(!open)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-violet-600 hover:bg-violet-700 text-white rounded-full shadow-xl flex items-center justify-center transition-all z-50 hover:scale-110 active:scale-95"
        aria-label="Open LuxeBot chat"
      >
        {open ? <X size={22} /> : <MessageCircle size={22} />}
        {/* Unread pulse dot */}
        {!open && (
          <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 bg-green-400 rounded-full border-2 border-white animate-pulse" />
        )}
      </button>

      {/* ── Chat window ── */}
      {open && (
        <div className="fixed bottom-24 right-6 w-[340px] h-[520px] flex flex-col z-50 animate-fade-in rounded-2xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">

          {/* Header */}
          <div className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white px-4 py-3 flex items-center gap-3 shrink-0">
            <div className="w-9 h-9 bg-white/20 rounded-full flex items-center justify-center shrink-0">
              <Bot size={18} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="font-bold text-sm">LuxeBot</p>
                <Sparkles size={12} className="text-amber-300" />
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-green-400 rounded-full" />
                <p className="text-[11px] text-violet-200">Online · AI Shopping Assistant</p>
              </div>
            </div>
            <button
              onClick={clearChat}
              className="p-1.5 hover:bg-white/20 rounded-lg transition"
              aria-label="Clear chat"
              title="Clear chat"
            >
              <Trash2 size={14} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3 space-y-3 bg-slate-50 dark:bg-slate-900">
            {msgs.map((m, i) => (
              <div key={i} className={`flex gap-2 ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                {m.role === "assistant" && (
                  <div className="w-7 h-7 bg-violet-100 dark:bg-violet-900 rounded-full flex items-center justify-center shrink-0 mt-0.5">
                    <Bot size={13} className="text-violet-600 dark:text-violet-400" />
                  </div>
                )}
                <div className={`max-w-[82%] px-3 py-2.5 rounded-2xl text-sm leading-relaxed ${
                  m.role === "user"
                    ? "bg-violet-600 text-white rounded-br-sm shadow-sm"
                    : "bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-bl-sm shadow-sm border border-slate-100 dark:border-slate-700"
                }`}>
                  {renderText(m.content)}
                </div>
              </div>
            ))}

            {/* Typing indicator */}
            {loading && (
              <div className="flex gap-2 justify-start">
                <div className="w-7 h-7 bg-violet-100 dark:bg-violet-900 rounded-full flex items-center justify-center shrink-0">
                  <Bot size={13} className="text-violet-600" />
                </div>
                <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 px-4 py-3 rounded-2xl rounded-bl-sm shadow-sm flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-violet-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-1.5 h-1.5 bg-violet-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-1.5 h-1.5 bg-violet-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            )}

            {/* Quick suggestion chips (only on fresh chat) */}
            {showChips && !loading && (
              <div className="pt-1">
                <p className="text-[10px] text-slate-400 font-medium mb-2 px-1">Quick questions:</p>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_CHIPS.map((chip) => (
                    <button
                      key={chip}
                      onClick={() => send(chip)}
                      className="text-[11px] px-2.5 py-1 rounded-full bg-violet-50 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300 border border-violet-200 dark:border-violet-700 hover:bg-violet-100 dark:hover:bg-violet-900/50 transition font-medium"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="p-3 border-t border-slate-200 dark:border-slate-700 flex gap-2 bg-white dark:bg-slate-900 shrink-0">
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
              placeholder="Ask me anything..."
              className="flex-1 text-sm px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500 transition"
              aria-label="Chat input"
            />
            <button
              onClick={() => send()}
              disabled={!input.trim() || loading}
              className="w-9 h-9 bg-violet-600 hover:bg-violet-700 disabled:opacity-40 text-white rounded-xl flex items-center justify-center transition shrink-0"
              aria-label="Send"
            >
              {loading ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
            </button>
          </div>

          {/* Footer */}
          <div className="px-3 pb-2 bg-white dark:bg-slate-900 shrink-0">
            <p className="text-[10px] text-slate-400 text-center">
              Powered by <span className="text-violet-500 font-medium">Azure OpenAI</span> · Luxe Market AI
            </p>
          </div>
        </div>
      )}
    </>
  );
}
