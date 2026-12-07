// components/ChatbotIcon.jsx
'use client';

import { MessageCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';

const ChatbotIcon = () => {
  const router = useRouter();

  const handleClick = () => {
    router.push('/chatbot');
  };

  return (
    <button
      onClick={handleClick}
      aria-label="Open Chatbot"
      className="group fixed bottom-5 right-5 z-[1000] flex h-14 w-14 items-center justify-center rounded-full border border-[#67DCE5]/25 bg-[#08090A]/95 text-[#67DCE5] shadow-[0_18px_45px_-18px_rgba(0,0,0,0.85)] backdrop-blur-xl transition-all duration-300 hover:border-[#67DCE5]/50 hover:bg-[#67DCE5]/[0.08] hover:text-[#8AE7EE] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#67DCE5]/45 sm:bottom-6 sm:right-6 sm:h-16 sm:w-16"
    >
      <span className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_center,rgba(103,220,229,0.12),transparent_70%)] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

      <MessageCircle className="relative h-6 w-6 transition-transform duration-300 group-hover:-translate-y-0.5 sm:h-7 sm:w-7" />

      <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full border border-[#08090A] bg-[#67DCE5] sm:right-2 sm:top-2" />
    </button>
  );
};

export default ChatbotIcon;