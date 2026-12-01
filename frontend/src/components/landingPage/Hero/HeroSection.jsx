import React from 'react'
import { EncryptedText } from '@/components/ui/encrypted-text'
import { motion as Motion } from 'motion/react'
import { ArrowDown, ArrowUpRight, MessageCircle, Radio, Sparkles } from 'lucide-react'

function HeroSection() {
  const startChatting = () => {
    window.location.href = `${import.meta.env.VITE_BACKEND_URI}oauth2/authorization/google`
  }

  return (
    <section
      id="home"
      className="relative isolate flex min-h-[820px] w-full items-center justify-center overflow-hidden bg-[#08090d] px-5 pb-20 pt-32 text-white sm:px-8 md:min-h-screen"
    >
      <div aria-hidden="true" className="soft-grid absolute inset-0 -z-10 opacity-70" />
      <Motion.div
        aria-hidden="true"
        className="absolute -left-36 top-28 -z-10 h-96 w-96 rounded-full bg-violet-600/20 blur-[120px]"
        animate={{ x: [0, 40, 0], y: [0, 24, 0], scale: [1, 1.12, 1] }}
        transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
      />
      <Motion.div
        aria-hidden="true"
        className="absolute -right-32 bottom-8 -z-10 h-[28rem] w-[28rem] rounded-full bg-sky-500/10 blur-[130px]"
        animate={{ x: [0, -32, 0], y: [0, -26, 0] }}
        transition={{ duration: 19, repeat: Infinity, ease: 'easeInOut' }}
      />

      <div className="mx-auto grid w-full max-w-7xl items-center gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
        <div className="relative z-10 mx-auto max-w-2xl text-center lg:mx-0 lg:text-left">
          <Motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.15 }}
            className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.045] px-3.5 py-2 text-xs font-semibold tracking-wide text-slate-300 shadow-lg shadow-black/10 backdrop-blur"
          >
            <Sparkles size={14} className="text-violet-300" />
            Less noise. More meaningful conversations.
          </Motion.div>

          <h1 className="font-display text-6xl font-extrabold leading-[0.98] tracking-[-0.075em] sm:text-7xl md:text-8xl lg:text-[6.6rem]">
            {['C', 'h', 'a', 't', 't', 'y'].map((letter, index) => (
              <Motion.span
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0, rotate: index % 2 === 0 ? 0 : -2 }}
                transition={{
                  duration: 0.5,
                  delay: index * 0.1,
                  ease: [0.2, 0.8, 0.2, 1],
                }}
                className="inline-block"
              >
                {letter}
              </Motion.span>
            ))}
            <br />
            <span className="bg-gradient-to-r from-violet-200 via-white to-sky-200 bg-clip-text text-[0.58em] tracking-[-0.06em] text-transparent">
              made for the moments
              <br className="hidden sm:block" /> that matter.
            </span>
          </h1>

          <p className="mx-auto mt-7 max-w-xl text-base leading-7 text-slate-400 sm:text-lg sm:leading-8 lg:mx-0">
            A quieter place to catch up, share a thought, or keep a conversation going. Chatty keeps the focus on people—not endless feeds and distractions.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-start">
            <button
              onClick={startChatting}
              className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-violet-300 px-5 text-sm font-bold text-[#17131e] shadow-[0_8px_30px_rgba(167,139,250,0.2)] transition hover:-translate-y-0.5 hover:bg-violet-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-200"
            >
              Start a conversation
              <ArrowUpRight size={16} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </button>
            <a
              href="#Service"
              className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-white/10 px-5 text-sm font-semibold text-slate-300 transition hover:border-white/20 hover:bg-white/[0.04] hover:text-white"
            >
              See how it works <ArrowDown size={15} />
            </a>
          </div>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-xs font-medium text-slate-500 lg:justify-start">
            <span className="inline-flex items-center gap-2"><Radio size={14} className="text-emerald-300" /> Real-time by design</span>
            <span className="hidden h-1 w-1 rounded-full bg-slate-700 sm:block" />
            <span className="inline-flex items-center gap-2"><MessageCircle size={14} className="text-violet-300" /> Simple, personal chat</span>
          </div>
          <p className="mt-4 text-xs text-slate-600">
            <EncryptedText
              text="A small space for good conversations."
              encryptedClassName="text-slate-600"
              revealedClassName="text-slate-400"
              revealDelayMs={65}
            />
          </p>
        </div>

        <Motion.div
          initial={{ opacity: 0, y: 26, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
          className="relative mx-auto w-full max-w-[540px]"
        >
          <Motion.div
            aria-hidden="true"
            className="absolute -inset-8 rounded-[3rem] bg-gradient-to-br from-violet-500/15 via-transparent to-sky-400/10 blur-2xl"
            animate={{ opacity: [0.55, 0.9, 0.55] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          />
          <div className="relative overflow-hidden rounded-[1.75rem] border border-white/[0.11] bg-[#101117]/90 p-3 shadow-[0_35px_110px_rgba(0,0,0,0.5)] backdrop-blur-xl sm:p-4">
            <div className="flex items-center justify-between border-b border-white/[0.07] px-3 pb-4 pt-2">
              <div className="flex items-center gap-3">
                <div className="relative flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-violet-300 to-indigo-500 text-sm font-bold text-white">
                  A
                  <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-[#101117] bg-emerald-400" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">Alex Morgan</p>
                  <p className="mt-0.5 text-xs text-emerald-300">Here for the conversation</p>
                </div>
              </div>
              <div className="flex gap-1.5" aria-hidden="true">
                <span className="h-1.5 w-1.5 rounded-full bg-slate-600" />
                <span className="h-1.5 w-1.5 rounded-full bg-slate-600" />
                <span className="h-1.5 w-1.5 rounded-full bg-slate-600" />
              </div>
            </div>
            <div className="flex min-h-[320px] flex-col justify-end gap-4 px-2 py-6 sm:min-h-[370px] sm:px-4">
              <Motion.div
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.9 }}
                className="max-w-[82%] self-start rounded-2xl rounded-bl-md border border-white/[0.07] bg-white/[0.045] px-4 py-3 text-sm leading-6 text-slate-200"
              >
                Hey! It’s been a while. How have you been?
                <span className="mt-2 block text-[10px] text-slate-500">10:42 AM</span>
              </Motion.div>
              <Motion.div
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1.2 }}
                className="max-w-[82%] self-end rounded-2xl rounded-br-md bg-violet-300 px-4 py-3 text-sm leading-6 text-[#1c1625]"
              >
                Good, actually. I’ve been meaning to catch up with you.
                <span className="mt-2 block text-right text-[10px] text-violet-900/70">10:43 AM · Seen</span>
              </Motion.div>
              <Motion.div
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1.5 }}
                className="max-w-[82%] self-start rounded-2xl rounded-bl-md border border-white/[0.07] bg-white/[0.045] px-4 py-3 text-sm leading-6 text-slate-200"
              >
                Then let’s make time this week. Coffee?
                <span className="mt-2 block text-[10px] text-slate-500">10:44 AM</span>
              </Motion.div>
              <Motion.div
                animate={{ y: [0, -2, 0] }}
                transition={{ duration: 1.8, repeat: Infinity }}
                className="flex w-fit items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.035] px-3 py-2"
              >
                {[0, 1, 2].map((dot) => (
                  <Motion.span
                    key={dot}
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 1.2, repeat: Infinity, delay: dot * 0.18 }}
                    className="h-1.5 w-1.5 rounded-full bg-violet-300"
                  />
                ))}
                <span className="ml-1 text-[10px] text-slate-500">Alex is typing</span>
              </Motion.div>
            </div>
            <div className="flex items-center gap-2 rounded-2xl border border-white/[0.08] bg-[#171820] px-4 py-3.5">
              <span className="flex-1 text-sm text-slate-500">Write something thoughtful…</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-300 text-[#17131e]">
                <ArrowUpRight size={16} />
              </span>
            </div>
          </div>
          <Motion.div
            animate={{ y: [0, -7, 0], rotate: [0, 1.4, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -bottom-5 -left-5 hidden items-center gap-2 rounded-2xl border border-white/10 bg-[#15161d]/90 px-4 py-3 text-xs font-medium text-slate-300 shadow-xl backdrop-blur-xl sm:flex"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-300/10 text-emerald-300">
              <Radio size={14} />
            </span>
            A conversation, happening now
          </Motion.div>
        </Motion.div>
      </div>
    </section>
  )
}

export default HeroSection
