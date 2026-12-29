import React, { useEffect, useState, useRef } from 'react';
import { motion as Motion } from 'motion/react';

const initialChatMessages = [
  { id: 1, text: "Hey! It’s been a while. How have you been?", sender: "other", time: "10:00 AM", avatar: "AJ" },
  { id: 2, text: "Good, actually. I’ve been meaning to catch up.", sender: "user", time: "10:01 AM", avatar: "ME" },
  { id: 3, text: "We should make some time this week.", sender: "other", time: "10:02 AM", avatar: "AJ" },
  { id: 4, text: "I’d like that. Coffee on Thursday?", sender: "user", time: "10:04 AM", avatar: "ME" },
  { id: 5, text: "It’s a plan. See you then.", sender: "other", time: "10:05 AM", avatar: "AJ" }
];

export default function DummyChat() {
  const [mounted, setMounted] = useState(false);
  const [messages, setMessages] = useState(initialChatMessages);
  const [inputValue, setInputValue] = useState("");
  const chatContainerRef = useRef(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {

    if (chatContainerRef.current) {
        chatContainerRef.current.scrollTo({
            top: chatContainerRef.current.scrollHeight,
            behavior: 'smooth'
        });
    }
  }, [messages]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const newMessage = {
      id: Date.now(),
      text: inputValue,
      sender: "user",
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      avatar: "ME"
    };

    setMessages((prev) => [...prev, newMessage]);
    setInputValue("");
  };

  if (!mounted) return null;

  return (
    <section className="landing-demo relative flex h-fit w-full flex-col items-center justify-center overflow-hidden px-4 py-16">
      <div aria-hidden="true" className="pointer-events-none absolute -top-32 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-violet-500/[0.07] blur-[110px]" />
      <div className="relative z-10 mb-5 text-center">
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-violet-200/70">A conversation, not a feed</p>
        <h2 className="landing-demo-heading mt-2 font-display text-2xl font-bold tracking-tight sm:text-3xl">The little moments deserve a place.</h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">Try the sample conversation below. The best chats are often just a hello away.</p>
      </div>

      <div 
        ref={chatContainerRef}
        className="chat-scroll relative z-10 flex h-[380px] w-full max-w-3xl flex-col gap-5 overflow-y-auto rounded-[1.75rem] border border-white/[0.07] bg-white/[0.018] px-4 py-7 shadow-[0_30px_90px_rgba(0,0,0,0.2)] sm:h-[440px] sm:px-8 sm:py-9"
        style={{ 
            maskImage: "linear-gradient(to bottom, transparent 0%, black 5%, black 85%, transparent 100%)", 
            WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, black 5%, black 85%, transparent 100%)" 
        }}
      >
        {messages.map((msg, idx) => (
          <Motion.div
            key={msg.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.4, delay: msg.id <= 7 ? idx * 0.15 : 0 }}
            className={`flex w-full items-end gap-2 ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
          >
            {msg.sender === "other" && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.05] text-xs font-bold text-slate-300">
                    {msg.avatar}
                </div>
            )}
            
            <div className={`max-w-[75%] md:max-w-[60%] h-fit px-2 py-1 flex flex-col ${
              msg.sender === 'user' 
                ? 'rounded-2xl rounded-br-sm bg-violet-300 text-[#211b2b] shadow-lg shadow-violet-950/10'
                : 'rounded-2xl rounded-bl-sm border border-white/[0.07] bg-[#191a22] text-slate-200 shadow-lg shadow-black/20'
            }`}>
              {msg.file ? (
                <div className="flex items-center gap-3 bg-neutral-800/20 p-3 rounded-xl ">
                    <div className="w-10 h-10 bg-neutral-700/80 rounded-lg flex items-center justify-center text-lg shadow-inner">
                        ZIP
                    </div>
                    <div className="flex flex-col">
                        <span className="text-sm font-semibold text-white tracking-wide">Project_Assets.zip</span>
                        <span className="text-xs text-neutral-400">2.4 MB</span>
                    </div>
                </div>
              ) : (
                <p className="text-sm md:text-sm leading-relaxed tracking-wide font-medium">{msg.text}</p>
              )}
              <span className={`mt-2 block text-right text-[10px] font-medium tracking-wide sm:text-xs ${msg.sender === 'user' ? 'text-violet-900/60' : 'text-slate-500'}`}>{msg.time}</span>
            </div>

            {msg.sender === "user" && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-violet-200/20 bg-violet-300/15 text-xs font-bold text-violet-100">
                    {msg.avatar}
                </div>
            )}
          </Motion.div>
        ))}
      </div>

      <form 
        onSubmit={handleSendMessage} 
        className="relative z-20 mt-4 flex w-full max-w-2xl items-center gap-3 px-1 sm:px-4 md:px-0"
      >
        <div className="group relative w-full shadow-2xl shadow-violet-500/[0.05]">
            <input 
                type="text" 
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Try sending a message…"
                className="w-full rounded-2xl border border-white/[0.09] bg-[#171820] py-4 pl-5 pr-16 text-sm text-slate-100 outline-none shadow-inner transition-all duration-300 placeholder:text-slate-500 focus:border-violet-200/30 focus:ring-4 focus:ring-violet-300/[0.04]"
            />
            <button 
                type="submit"
                disabled={!inputValue.trim()}
                aria-label="Send sample message"
                className="absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 shrink-0 items-center justify-center rounded-xl bg-violet-300 text-[#17131e] shadow-[0_4px_15px_rgba(167,139,250,0.2)] transition-all duration-300 hover:bg-violet-200 disabled:cursor-not-allowed disabled:bg-white/[0.06] disabled:text-slate-600 disabled:shadow-none"
            >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="translate-x-[1px] translate-y-[-1px]"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>
            </button>
        </div>
      </form>
    </section>
  );
}
