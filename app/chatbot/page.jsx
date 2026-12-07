"use client";

import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Scissors, Send, ArrowLeft, Sparkles, Bot, User } from "lucide-react";
import { useRouter } from "next/navigation";

export default function ChatbotPage() {
  const [message, setMessage] = useState("");
  const [chat, setChat] = useState([]);
  const [loading, setLoading] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);

  const chatEndRef = useRef(null);
  const router = useRouter();

  // 🔐 AUTH CHECK
  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      router.replace("/auth/login");
    } else {
      setCheckingAuth(false);
    }
  }, [router]);

  // 📜 AUTO SCROLL
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat]);

  // 💬 SEND MESSAGE
  const sendMessage = async () => {
    if (!message.trim()) return;

    const token = localStorage.getItem("token");

    if (!token) {
      router.replace("/auth/login");
      return;
    }

    const userText = message;

    setChat((prev) => [...prev, { role: "user", text: userText }]);
    setLoading(true);
    setMessage("");

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/ai/chat`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ message: userText }),
        }
      );

      // 🔐 Unauthorized
      if (res.status === 401 || res.status === 403) {
        router.replace("/auth/login");
        return;
      }

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.message || "Something went wrong");
      }

      setChat((prev) => [
        ...prev,
        { role: "assistant", text: data.reply || "No response" },
      ]);
    } catch (error) {
      console.error(error);

      setChat((prev) => [
        ...prev,
        { role: "assistant", text: "⚠️ Error: Failed to get response" },
      ]);
    }

    setLoading(false);
  };

  // ⏳ LOADING SCREEN (AUTH CHECK)
  if (checkingAuth) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#050607] px-4 text-[#F5F5F0]">
        <div className="flex flex-col items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#67DCE5]/20 bg-[#67DCE5]/[0.06]">
            <Scissors className="h-6 w-6 animate-pulse text-[#67DCE5]" />
          </div>
          <p className="text-sm text-neutral-400">Checking authentication...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen w-screen items-center justify-center overflow-hidden bg-[#050607] px-4 py-6 text-[#F5F5F0]">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_at_top,rgba(103,220,229,0.07),transparent_65%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:100%_88px] opacity-40" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 flex h-[calc(100vh-3rem)] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-white/[0.07] bg-[#08090A]/95 shadow-[0_40px_120px_-40px_rgba(0,0,0,0.9)] sm:h-[82vh]"
      >
        {/* HEADER */}
        <header className="flex shrink-0 items-center justify-between gap-4 border-b border-white/[0.06] px-4 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => router.push("/")}
              className="group flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.02] text-neutral-400 transition-all duration-300 hover:border-[#67DCE5]/25 hover:bg-[#67DCE5]/[0.05] hover:text-[#67DCE5]"
              aria-label="Go back"
            >
              <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-0.5" />
            </button>

            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#67DCE5]/20 bg-[#67DCE5]/[0.06]">
              <Scissors className="h-5 w-5 text-[#67DCE5]" />
            </div>

            <div className="min-w-0">
              <p className="text-[10px] font-medium uppercase tracking-[0.26em] text-[#67DCE5]/75">
                BarberBook AI
              </p>
              <h1 className="mt-1 truncate text-lg font-semibold tracking-[-0.02em] text-[#F5F5F0] sm:text-xl">
                Barber AI Assistant
              </h1>
            </div>
          </div>

          <div className="hidden shrink-0 items-center gap-2 rounded-full border border-white/[0.07] bg-white/[0.02] px-3.5 py-2 sm:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-[#67DCE5]" />
            <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-neutral-400">
              Online
            </span>
          </div>
        </header>

        {/* CHAT AREA */}
        <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6 sm:py-6">
          <div className="mx-auto w-full max-w-3xl space-y-4">
            {chat.length === 0 && !loading && (
              <div className="flex flex-col items-center justify-center px-4 py-10 text-center sm:py-16">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#67DCE5]/20 bg-[#67DCE5]/[0.06]">
                  <Sparkles className="h-7 w-7 text-[#67DCE5]" />
                </div>

                <p className="mt-5 text-[10px] font-medium uppercase tracking-[0.28em] text-neutral-500">
                  Personal Grooming Assistant
                </p>
                <h2 className="mt-3 text-2xl font-semibold tracking-[-0.02em] text-[#F5F5F0] sm:text-3xl">
                  Ask anything about your look
                </h2>
                <p className="mt-3 max-w-md text-sm leading-6 text-neutral-400">
                  Get hairstyle, beard, grooming, and barber appointment guidance
                  from your personal AI assistant.
                </p>
              </div>
            )}

            {chat.map((msg, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, ease: "easeOut" }}
                className={`flex items-end gap-2.5 sm:gap-3 ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {msg.role !== "user" && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#67DCE5]/20 bg-[#67DCE5]/[0.06] sm:h-9 sm:w-9">
                    <Bot className="h-4 w-4 text-[#67DCE5]" />
                  </div>
                )}

                <div
                  className={`max-w-[82%] rounded-2xl border px-4 py-3 text-sm leading-6 sm:max-w-[72%] ${
                    msg.role === "user"
                      ? "rounded-br-md border-[#67DCE5]/25 bg-[#67DCE5]/[0.09] text-[#F5F5F0]"
                      : "rounded-bl-md border-white/[0.07] bg-white/[0.02] text-neutral-200"
                  }`}
                >
                  {msg.text}
                </div>

                {msg.role === "user" && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.02] sm:h-9 sm:w-9">
                    <User className="h-4 w-4 text-neutral-400" />
                  </div>
                )}
              </motion.div>
            ))}

            {/* LOADING */}
            {loading && (
              <div className="flex items-end gap-2.5 sm:gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#67DCE5]/20 bg-[#67DCE5]/[0.06] sm:h-9 sm:w-9">
                  <Bot className="h-4 w-4 text-[#67DCE5]" />
                </div>

                <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-white/[0.07] bg-white/[0.02] px-4 py-3.5">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#67DCE5]/70 [animation-delay:-0.3s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#67DCE5]/70 [animation-delay:-0.15s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#67DCE5]/70" />
                </div>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>
        </div>

        {/* INPUT */}
        <div className="shrink-0 border-t border-white/[0.06] bg-[#050607]/80 px-4 py-4 sm:px-6">
          <div className="mx-auto flex w-full max-w-3xl items-end gap-2.5 sm:gap-3">
            <input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              placeholder="Ask something..."
              className="h-12 min-w-0 flex-1 rounded-full border border-white/[0.08] bg-white/[0.02] px-5 text-sm text-[#F5F5F0] outline-none transition-colors placeholder:text-neutral-600 focus:border-[#67DCE5]/40 focus:bg-white/[0.035]"
            />

            <motion.button
              whileTap={{ scale: 0.94 }}
              onClick={sendMessage}
              disabled={!message.trim() || loading}
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#67DCE5]/25 bg-[#67DCE5]/[0.09] text-[#67DCE5] transition-all duration-300 hover:border-[#67DCE5]/45 hover:bg-[#67DCE5]/[0.15] hover:text-[#8AE7EE] disabled:cursor-not-allowed disabled:border-white/[0.06] disabled:bg-white/[0.02] disabled:text-neutral-600 disabled:opacity-60"
              aria-label="Send message"
            >
              <Send className="h-5 w-5" />
            </motion.button>
          </div>

          <p className="mx-auto mt-3 max-w-3xl text-center text-[10px] leading-4 text-neutral-600 sm:text-left">
            AI responses may be inaccurate. For urgent concerns, consult a
            professional barber.
          </p>
        </div>
      </motion.div>

      <style jsx global>{`
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }

        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }

        @media (prefers-reduced-motion: reduce) {
          * {
            animation-duration: 0.01ms !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>
    </div>
  );
}