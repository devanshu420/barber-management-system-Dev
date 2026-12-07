"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Wand2,
  Sparkles,
  GalleryHorizontal,
  ArrowLeft,
  Scissors,
  UserRound,
  ImageIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";

import ChatInput from "@/components/hairstyle/ChatInput";
import ChatMessage from "@/components/hairstyle/ChatMessage";
import Loader from "@/components/hairstyle/Loader";
import GalleryModal from "@/components/hairstyle/GalleryModal";
import FullScreenImageModal from "@/components/hairstyle/FullScreenImageModal";

const FACE_PROMPTS = [
  "Analyze my face and suggest the best hairstyle like a professional barber.",
  "Analyze my face and suggest the best beard style like a professional barber.",
  "Give me the most suitable haircut for my face shape and hairline.",
];

const HAIR_STYLE_PROMPTS = [
  "Curly fade hairstyle with natural volume on top and clean tapered sides",
  "Short textured crop with light fade and messy top",
  "Buzz cut with sharp clean edges and even length",
  "Low fade with side part and smooth combed finish",
  "Classic taper with clean neckline and soft textured top",
  "Modern mid fade with thick top and natural finish",
];

const BEARD_STYLE_PROMPTS = [
  "Heavy stubble beard with sharp cheek line and clean neckline",
  "Short boxed beard with neat edges and natural density",
  "Corporate beard with clean jawline and trimmed mustache",
  "Balbo beard with defined chin beard and separated mustache",
  "Van Dyke beard with pointed goatee and detached mustache",
  "Clean mustache with light stubble and sharp finishing",
];

function PromptSection({ title, icon: Icon, items, onPick, activePrompt }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03]">
          <Icon className="h-4 w-4 text-[#67DCE5]" />
        </div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-neutral-500">
          {title}
        </p>
      </div>

      <div className="space-y-2">
        {items.map((chip) => {
          const active = activePrompt === chip;

          return (
            <button
              key={chip}
              type="button"
              onClick={() => onPick(chip)}
              className={`group w-full rounded-2xl border px-4 py-3 text-left text-xs leading-5 transition-all duration-300 ${
                active
                  ? "border-[#67DCE5]/35 bg-[#67DCE5]/[0.07] text-[#67DCE5]"
                  : "border-white/[0.07] bg-white/[0.015] text-neutral-300 hover:border-[#67DCE5]/25 hover:bg-[#67DCE5]/[0.045] hover:text-[#67DCE5]"
              }`}
            >
              {chip}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function Page() {
  const [prompt, setPrompt] = useState("");
  const [file, setFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);

  const [loading, setLoading] = useState(false);
  const [chat, setChat] = useState([]);
  const [error, setError] = useState(null);

  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [galleryLoading, setGalleryLoading] = useState(false);
  const [gallery, setGallery] = useState([]);

  const [selectedImage, setSelectedImage] = useState(null);

  const [chatTopHeight, setChatTopHeight] = useState(64);
  const [isResizing, setIsResizing] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const [checkingAuth, setCheckingAuth] = useState(true);

  const messagesEndRef = useRef(null);
  const rightPanelRef = useRef(null);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      setError("Please login first");
      router.replace("/auth/login");
      return;
    }

    setCheckingAuth(false);
  }, [router]);

  useEffect(() => {
    if (!file) {
      setFilePreview(null);
      return;
    }

    const url = URL.createObjectURL(file);
    setFilePreview(url);

    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat, loading]);

  useEffect(() => {
    const updateHeight = (clientY) => {
      if (!rightPanelRef.current) return;

      const rect = rightPanelRef.current.getBoundingClientRect();
      const headerHeight = 57;
      const usableTop = rect.top + headerHeight;
      const usableHeight = rect.height - headerHeight;

      const offsetY = clientY - usableTop;
      const nextTop = (offsetY / usableHeight) * 100;
      const clamped = Math.max(35, Math.min(82, nextTop));

      setChatTopHeight(clamped);
    };

    const handleMouseMove = (e) => {
      if (!isResizing) return;
      updateHeight(e.clientY);
    };

    const handleTouchMove = (e) => {
      if (!isResizing) return;
      if (!e.touches?.[0]) return;
      updateHeight(e.touches[0].clientY);
    };

    const stopResize = () => {
      setIsResizing(false);
      document.body.style.userSelect = "";
      document.body.style.cursor = "";
    };

    if (isResizing) {
      document.body.style.userSelect = "none";
      document.body.style.cursor = "row-resize";
    }

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", stopResize);
    window.addEventListener("touchmove", handleTouchMove, { passive: true });
    window.addEventListener("touchend", stopResize);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", stopResize);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", stopResize);
    };
  }, [isResizing]);

  const handleSubmit = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      setError("Please login first");
      router.replace("/auth/login");
      return;
    }

    if (!prompt.trim()) {
      setError("Please enter a hairstyle prompt.");
      return;
    }

    if (!file) {
      setError("Please upload a face image.");
      return;
    }

    setError(null);
    setLoading(true);

    const userMessage = {
      id: `user-${Date.now()}`,
      prompt,
      originalImageUrl: filePreview || undefined,
      role: "user",
    };

    setChat((prev) => [...prev, userMessage]);

    try {
      const formData = new FormData();
      formData.append("image", file);
      formData.append("prompt", prompt);

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/hairstyle/hairstyle-generator`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      let data = null;
      try {
        data = await res.json();
      } catch {
        data = null;
      }

      if (res.status === 401 || res.status === 403) {
        setError("Please login first");
        router.replace("/auth/login");
        return;
      }

      if (!res.ok) {
        throw new Error(
          data?.message ||
            data?.error ||
            data?.msg ||
            "Failed to generate image"
        );
      }

      const generatedUrl =
        data?.data?.generatedImageUrl ||
        data?.data?.imageUrl ||
        data?.generatedImageUrl ||
        data?.imageUrl ||
        "";

      const apiSuccess =
        data?.success !== false &&
        data?.data?.success !== false &&
        !data?.error;

      if (!apiSuccess || !generatedUrl || typeof generatedUrl !== "string") {
        throw new Error("Failed to generate image");
      }

      const assistantMessage = {
        id: `ai-${Date.now()}`,
        prompt,
        generatedImageUrl: generatedUrl,
        role: "assistant",
      };

      setChat((prev) => [...prev, assistantMessage]);
      setPrompt("");
      setFile(null);
      setFilePreview(null);
    } catch (err) {
      console.error("Generate image error:", err);

      const message =
        err?.message === "Please login first"
          ? "Please login first"
          : "Failed to generate image";

      setError(message);

      setChat((prev) =>
        prev.filter((msg) => msg.id !== userMessage.id || msg.role !== "user")
      );
    } finally {
      setLoading(false);
    }
  };

  const handleOpenGallery = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      setError("Please login first");
      router.replace("/auth/login");
      return;
    }

    setIsGalleryOpen(true);
    setGalleryLoading(true);
    setError(null);

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/hairstyle/all-photos`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (res.status === 401 || res.status === 403) {
        setError("Please login first");
        setIsGalleryOpen(false);
        router.replace("/auth/login");
        return;
      }

      if (!res.ok) {
        throw new Error("Failed to load gallery");
      }

      const data = await res.json();

      const items = (data?.data || data || []).map((item) => ({
        id: item._id || Math.random().toString(36).slice(2),
        prompt: item.prompt || "Generated hairstyle",
        imageUrl:
          item.generatedImageUrl ||
          item.imageUrl ||
          item.originalImageUrl ||
          "",
      }));

      setGallery(items);
    } catch (err) {
      console.error(err);

      if (err?.message === "Please login first") {
        setError("Please login first");
      } else {
        setError("Failed to load gallery");
      }
    } finally {
      setGalleryLoading(false);
    }
  };

  if (checkingAuth) {
    return (
      <main className="flex h-screen items-center justify-center bg-[#050607] px-4 text-[#F5F5F0]">
        <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] px-6 py-4 text-sm text-neutral-300 backdrop-blur-xl">
          Checking authentication...
        </div>
      </main>
    );
  }

  return (
    <main className="relative h-screen overflow-hidden bg-[#050607] text-[#F5F5F0]">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_at_top,rgba(103,220,229,0.07),transparent_65%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:100%_88px] opacity-40" />
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(0,0,0,0.15),rgba(0,0,0,0.4),rgba(0,0,0,0.72))]" />
      </div>

      <div className="relative z-10 mx-auto flex h-screen w-full max-w-7xl flex-col overflow-hidden px-4 py-4 sm:px-6 sm:py-5 lg:px-8 lg:py-6">
        <header className="mb-4 flex shrink-0 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
          <div className="flex items-start gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => router.push("/")}
              className="group mt-1 inline-flex h-9 items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.02] px-3.5 text-xs font-medium text-neutral-400 transition-all duration-300 hover:border-[#67DCE5]/25 hover:bg-[#67DCE5]/[0.05] hover:text-[#67DCE5]"
            >
              <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-x-0.5" />
              <span className="hidden sm:inline">Back</span>
            </button>

            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#67DCE5]/20 bg-[#67DCE5]/[0.07] sm:h-12 sm:w-12">
              <Wand2 className="h-5 w-5 text-[#67DCE5] sm:h-6 sm:w-6" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-medium uppercase tracking-[0.28em] text-[#67DCE5]/75">
                AI Grooming Studio
              </p>
              <h1 className="mt-1.5 text-xl font-semibold leading-tight tracking-[-0.025em] text-[#F5F5F0] sm:text-2xl lg:text-3xl">
                AI Hairstyle Generator
              </h1>
              <p className="mt-1.5 line-clamp-2 max-w-2xl text-xs leading-5 text-neutral-400 sm:text-sm sm:leading-6">
                Upload your photo, try smart hairstyle and beard prompts, and
                preview polished AI-generated looks before visiting the barber.
              </p>
            </div>
          </div>

          <div className="flex shrink-0 gap-2">
            <button
              type="button"
              onClick={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-[#67DCE5]/20 bg-[#67DCE5]/[0.06] px-4 text-xs font-medium text-[#67DCE5] transition-all duration-300 hover:border-[#67DCE5]/40 hover:bg-[#67DCE5]/[0.11] md:hidden"
            >
              <Sparkles className="h-4 w-4" />
              <span className="hidden xs:inline">Prompts</span>
            </button>

            <button
              type="button"
              onClick={handleOpenGallery}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.02] px-4 text-xs font-medium text-neutral-300 transition-all duration-300 hover:border-[#67DCE5]/25 hover:bg-[#67DCE5]/[0.05] hover:text-[#67DCE5] sm:px-5 sm:text-sm"
            >
              <GalleryHorizontal className="h-4 w-4" />
              <span>View Photos</span>
            </button>
          </div>
        </header>

        <div className="flex min-h-0 flex-1 gap-3 overflow-hidden sm:gap-4">
          <AnimatePresence>
            {isMobileSidebarOpen && (
              <motion.div
                initial={{ opacity: 0, x: -300 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -300 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="fixed inset-0 z-50 md:hidden"
              >
                <div
                  className="absolute inset-0 bg-black/75 backdrop-blur-sm"
                  onClick={() => setIsMobileSidebarOpen(false)}
                />
                <motion.aside
                  initial={{ x: -300 }}
                  animate={{ x: 0 }}
                  exit={{ x: -300 }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                  className="absolute left-0 top-0 h-full w-80 max-w-[88vw] overflow-hidden rounded-r-3xl border border-white/[0.08] bg-[#08090A] p-5 shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9)]"
                >
                  <div className="mb-5 flex shrink-0 items-start justify-between gap-4">
                    <div>
                      <p className="text-[10px] font-medium uppercase tracking-[0.26em] text-[#67DCE5]/75">
                        Style Prompts
                      </p>
                      <p className="mt-2 text-xs leading-5 text-neutral-400">
                        Click any prompt to fill the input quickly.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsMobileSidebarOpen(false)}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.02] text-neutral-400 transition-colors hover:border-white/20 hover:text-white"
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="no-scrollbar min-h-0 flex-1 space-y-6 overflow-y-auto pb-5 pr-1">
                    <PromptSection
                      title="Face analysis"
                      icon={UserRound}
                      items={FACE_PROMPTS}
                      onPick={(prompt) => {
                        setPrompt(prompt);
                        setIsMobileSidebarOpen(false);
                      }}
                      activePrompt={prompt}
                    />

                    <PromptSection
                      title="Haircuts"
                      icon={Scissors}
                      items={HAIR_STYLE_PROMPTS}
                      onPick={(prompt) => {
                        setPrompt(prompt);
                        setIsMobileSidebarOpen(false);
                      }}
                      activePrompt={prompt}
                    />

                    <PromptSection
                      title="Beard styles"
                      icon={Sparkles}
                      items={BEARD_STYLE_PROMPTS}
                      onPick={(prompt) => {
                        setPrompt(prompt);
                        setIsMobileSidebarOpen(false);
                      }}
                      activePrompt={prompt}
                    />
                  </div>
                </motion.aside>
              </motion.div>
            )}
          </AnimatePresence>

          <aside className="hidden h-full w-[310px] shrink-0 flex-col overflow-hidden rounded-3xl border border-white/[0.07] bg-[#08090A] p-5 md:flex">
            <div className="mb-5 shrink-0">
              <p className="text-[10px] font-medium uppercase tracking-[0.26em] text-[#67DCE5]/75">
                Style Prompts
              </p>
              <p className="mt-2 text-xs leading-5 text-neutral-400">
                Click any prompt to fill the input quickly.
              </p>
            </div>

            <div className="no-scrollbar min-h-0 flex-1 space-y-6 overflow-y-auto pr-1">
              <PromptSection
                title="Face analysis"
                icon={UserRound}
                items={FACE_PROMPTS}
                onPick={setPrompt}
                activePrompt={prompt}
              />

              <PromptSection
                title="Haircuts"
                icon={Scissors}
                items={HAIR_STYLE_PROMPTS}
                onPick={setPrompt}
                activePrompt={prompt}
              />

              <PromptSection
                title="Beard styles"
                icon={Sparkles}
                items={BEARD_STYLE_PROMPTS}
                onPick={setPrompt}
                activePrompt={prompt}
              />
            </div>
          </aside>

          <section
            ref={rightPanelRef}
            className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-3xl border border-white/[0.07] bg-[#08090A]/95 shadow-[0_40px_120px_-40px_rgba(0,0,0,0.9)]"
          >
            <div className="flex shrink-0 items-center justify-between border-b border-white/[0.06] px-4 py-3 sm:px-5">
              <div className="flex items-center gap-2.5">
                <ImageIcon className="h-4 w-4 text-[#67DCE5]/80" />
                <span className="text-[10px] font-medium uppercase tracking-[0.22em] text-neutral-500">
                  Chat history
                </span>
              </div>

              <span className="text-[11px] text-neutral-500">
                {chat.length === 0
                  ? "No conversations yet"
                  : `${chat.length} message${chat.length > 1 ? "s" : ""}`}
              </span>
            </div>

            <div className="min-h-0 flex-1 overflow-hidden">
              <div
                className="min-h-0 overflow-hidden"
                style={{ height: `${chatTopHeight}%` }}
              >
                <div className="no-scrollbar h-full overflow-y-auto px-3 py-4 sm:px-4 sm:py-5 md:px-6">
                  <div className="mx-auto w-full max-w-4xl space-y-3 sm:space-y-4">
                    {chat.length === 0 && !loading && (
                      <div className="flex flex-col items-center justify-center px-3 py-10 text-center sm:px-6 sm:py-14">
                        <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#67DCE5]/20 bg-[#67DCE5]/[0.06]">
                          <Wand2 className="h-7 w-7 text-[#67DCE5]" />
                        </div>

                        <p className="mt-5 text-[10px] font-medium uppercase tracking-[0.28em] text-neutral-500">
                          Start Your Transformation
                        </p>
                        <h2 className="mt-3 text-xl font-semibold tracking-[-0.02em] text-[#F5F5F0] sm:text-2xl">
                          Start with a hairstyle idea
                        </h2>
                        <p className="mt-3 max-w-md text-sm leading-6 text-neutral-400">
                          Select a preset from the prompts menu or type your own
                          prompt below, then upload a clear portrait photo.
                        </p>
                      </div>
                    )}

                    <AnimatePresence initial={false}>
                      {chat.map((item) => (
                        <motion.div
                          key={item.id}
                          initial={{ opacity: 0, y: 14 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          transition={{ duration: 0.24, ease: "easeOut" }}
                        >
                          <ChatMessage
                            item={item}
                            onImageClick={(url) => setSelectedImage(url)}
                          />
                        </motion.div>
                      ))}
                    </AnimatePresence>

                    {loading && <Loader />}

                    <div ref={messagesEndRef} />
                  </div>
                </div>
              </div>

              <div
                onMouseDown={() => setIsResizing(true)}
                onTouchStart={() => setIsResizing(true)}
                className={`group relative hidden h-2.5 shrink-0 cursor-row-resize items-center justify-center border-y border-white/[0.06] sm:flex ${
                  isResizing
                    ? "bg-[#67DCE5]/[0.08]"
                    : "bg-white/[0.015] hover:bg-white/[0.04]"
                }`}
              >
                <div className="h-px w-16 rounded-full bg-white/15 transition-colors duration-300 group-hover:bg-[#67DCE5]/50 sm:w-24" />
              </div>

              <div
                className="overflow-hidden bg-[#050607]/70"
                style={{
                  height: isMobileSidebarOpen
                    ? "100%"
                    : `${100 - chatTopHeight}%`,
                }}
              >
                <div className="no-scrollbar h-full overflow-y-auto px-3 py-3 sm:px-4 sm:py-4 md:px-6">
                  <div className="mx-auto w-full max-w-4xl space-y-3">
                    {filePreview && (
                      <div className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.015] p-3 sm:p-3.5">
                        <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-white/[0.08] sm:h-12 sm:w-12">
                          <img
                            src={filePreview}
                            alt="Uploaded preview"
                            className="h-full w-full object-cover"
                          />
                        </div>

                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#F5F5F0] sm:text-sm">
                            Photo attached
                          </p>
                          <p className="mt-0.5 truncate text-[10px] leading-4 text-neutral-500 sm:text-xs">
                            This portrait will be used to generate hairstyle
                            previews.
                          </p>
                        </div>
                      </div>
                    )}

                    {error && (
                      <div className="rounded-2xl border border-rose-400/20 bg-rose-500/[0.06] px-4 py-3 text-xs leading-5 text-rose-200">
                        {error}
                      </div>
                    )}

                    <ChatInput
                      prompt={prompt}
                      setPrompt={setPrompt}
                      file={file}
                      setFile={setFile}
                      onSubmit={handleSubmit}
                      loading={loading}
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>

      <GalleryModal
        open={isGalleryOpen}
        onClose={() => setIsGalleryOpen(false)}
        loading={galleryLoading}
        items={gallery}
        onImageClick={(url) => setSelectedImage(url)}
      />

      <FullScreenImageModal
        imageUrl={selectedImage}
        onClose={() => setSelectedImage(null)}
      />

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
    </main>
  );
}