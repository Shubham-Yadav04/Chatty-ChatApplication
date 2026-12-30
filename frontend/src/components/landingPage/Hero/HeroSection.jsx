import React from 'react'
import { EncryptedText } from '@/components/ui/encrypted-text'
import { motion as Motion } from 'motion/react'
import { ArrowDown, ArrowUpRight, MessageCircle, Radio } from 'lucide-react'
import { beginOAuthLogin } from '../../../utils/auth'

function HeroSection() {
  return (
    <section id="home" className="landing-hero relative isolate flex min-h-[760px] w-full items-center justify-center overflow-hidden px-5 pb-20 pt-32 sm:px-8">
      <Motion.div
        aria-hidden="true"
        className="absolute -left-36 top-28 -z-10 h-96 w-96 rounded-full bg-violet-600/[0.09] blur-[120px]"
        animate={{ x: [0, 30, 0], y: [0, 20, 0], scale: [1, 1.08, 1] }}
        transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
      />
      <Motion.div
        aria-hidden="true"
        className="absolute -right-32 bottom-8 -z-10 h-[28rem] w-[28rem] rounded-full bg-indigo-500/[0.06] blur-[130px]"
        animate={{ x: [0, -24, 0], y: [0, -20, 0] }}
        transition={{ duration: 19, repeat: Infinity, ease: 'easeInOut' }}
      />

      <div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-1 sm:px-4 lg:grid-cols-[1.08fr_0.92fr] lg:gap-14">
        <div className="relative z-10 mx-auto w-full max-w-2xl text-left">
          <Motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.15 }}
            className="landing-hero-kicker mb-7 inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold tracking-wide"
          >
            <span className="landing-kicker-dot" />
            Less noise. More meaningful conversations.
          </Motion.div>

          <Motion.h1
            className="landing-hero-heading font-display font-extrabold leading-[0.98] tracking-[-0.075em]"
          >
            {['C', 'h', 'a', 't', 't', 'y'].map((letter, index) => (
              <Motion.span
                key={index}
                initial={{ opacity: 0, y: -18, rotateX: -72, rotateZ: -7 }}
                animate={{
                  opacity: 1,
                  y: index === 5 ? 3 : 0,
                  rotateX: index === 5 ? 13 : 0,
                  rotateZ: index === 5 ? -9 : 0,
                }}
                transition={{ duration: 0.52, delay: index * 0.11, ease: [0.2, 0.8, 0.2, 1] }}
                style={{ transformOrigin: '50% 100%', transformPerspective: 800 }}
                className="inline-block"
              >
                {letter}
              </Motion.span>
            ))}
            <br />
            <span className="landing-hero-title-accent landing-hero-subheading tracking-[-0.06em]">
              made for the moments
              <br className="hidden sm:block" /> that matter.
            </span>
          </Motion.h1>

          <p className="landing-hero-copy mt-7 max-w-xl text-base leading-7 sm:text-lg sm:leading-8">
            A quieter place to catch up, share a thought, or keep a conversation going. Chatty keeps the focus on people—not endless feeds and distractions.
          </p>
          <div className="mt-8 flex flex-col items-start gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => beginOAuthLogin()}
              className="landing-primary-cta group inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 text-sm font-bold transition hover:-translate-y-0.5"
            >
              Start a conversation
              <ArrowUpRight size={16} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </button>
            <a href="#Service" className="landing-secondary-cta inline-flex min-h-12 items-center gap-2 rounded-xl border px-5 text-sm font-semibold transition">
              See how it works <ArrowDown size={15} />
            </a>
          </div>
          <div className="landing-hero-meta mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-medium">
            <span className="inline-flex items-center gap-2"><Radio size={14} /> Real-time by design</span>
            <span className="hidden h-1 w-1 rounded-full sm:block" />
            <span className="inline-flex items-center gap-2"><MessageCircle size={14} /> Simple, personal chat</span>
          </div>
          <p className="landing-hero-caption mt-4 text-left text-xs">
            <EncryptedText
              text="A small space for good conversations."
              encryptedClassName="text-slate-600"
              revealedClassName="landing-caption-revealed"
              revealDelayMs={65}
            />
          </p>
        </div>

        <Motion.div
          initial={{ opacity: 0, y: 26, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
          className="relative mx-auto w-full max-w-[460px]"
        >
          <div className="landing-chat-preview relative overflow-hidden rounded-[1.75rem] border p-3 sm:p-4">
            <div className="landing-chat-preview-header flex items-center justify-between border-b px-3 pb-4 pt-2">
              <div className="flex items-center gap-3">
                <div className="landing-chat-avatar relative flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold">
                  A
                  <span className="landing-online-indicator absolute bottom-0 right-0 h-3 w-3 rounded-full border-2" />
                </div>
                <div>
                  <p className="landing-chat-name text-sm font-semibold">Alex Morgan</p>
                  <p className="landing-online-text mt-0.5 text-xs">Here for the conversation</p>
                </div>
              </div>
              <div className="flex gap-1.5" aria-hidden="true">
                <span className="landing-preview-dot h-1.5 w-1.5 rounded-full" />
                <span className="landing-preview-dot h-1.5 w-1.5 rounded-full" />
                <span className="landing-preview-dot h-1.5 w-1.5 rounded-full" />
              </div>
            </div>
            <div className="flex min-h-[285px] flex-col justify-end gap-3.5 px-2 py-5 sm:min-h-[320px] sm:px-4">
              <Motion.div
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.8 }}
                className="landing-message-in max-w-[82%] self-start rounded-2xl rounded-bl-md border px-4 py-3 text-sm leading-6"
              >
                Hey! It’s been a while. How have you been?
                <span className="landing-message-time mt-2 block text-[10px]">10:42 AM</span>
              </Motion.div>
              <Motion.div
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1.05 }}
                className="landing-message-out max-w-[82%] self-end rounded-2xl rounded-br-md px-4 py-3 text-sm leading-6"
              >
                Good, actually. I’ve been meaning to catch up with you.
                <span className="landing-message-time mt-2 block text-right text-[10px]">10:43 AM · Seen</span>
              </Motion.div>
              <Motion.div
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1.3 }}
                className="landing-message-in max-w-[82%] self-start rounded-2xl rounded-bl-md border px-4 py-3 text-sm leading-6"
              >
                Then let’s make time this week. Coffee?
                <span className="landing-message-time mt-2 block text-[10px]">10:44 AM</span>
              </Motion.div>
              <Motion.div
                animate={{ y: [0, -2, 0] }}
                transition={{ duration: 1.8, repeat: Infinity }}
                className="landing-typing flex w-fit items-center gap-1.5 rounded-full border px-3 py-2"
              >
                {[0, 1, 2].map((dot) => (
                  <Motion.span
                    key={dot}
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 1.2, repeat: Infinity, delay: dot * 0.18 }}
                    className="landing-typing-dot h-1.5 w-1.5 rounded-full"
                  />
                ))}
                <span className="landing-typing-label ml-1 text-[10px]">Alex is typing</span>
              </Motion.div>
            </div>
            <div className="landing-chat-compose flex items-center gap-2 rounded-2xl border px-4 py-3.5">
              <span className="landing-compose-placeholder flex-1 text-sm">Write something thoughtful…</span>
              <span className="landing-compose-send flex h-8 w-8 items-center justify-center rounded-xl">
                <ArrowUpRight size={16} />
              </span>
            </div>
          </div>
        </Motion.div>
      </div>
    </section>
  )
}

export default HeroSection
