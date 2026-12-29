import React, { useEffect, useRef, useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { AnimatePresence, motion as Motion } from 'motion/react'
import EmojiPicker from 'emoji-picker-react'
import {
  ArrowLeft,
  Check,
  ChevronDown,
  Ellipsis,
  Info,
  MessageCircle,
  Send,
  ShieldCheck,
  Smile,
  Sparkles,
  Sun,
  UserRound,
  Moon,
} from 'lucide-react'
import { useCurrentChat } from '../../utils/CurrentChatContext'
import { setCurrentChatRoom, setIsChatOpened } from '../../utils/UserRedux/UserSlice.jsx'
import { useWebSocket } from '../../utils/WebSocketContext'
import TypingStatus from './TypingStatus'
import ChatMessages from './ChatMessages'

function Avatar({ profile, size = 'h-11 w-11' }) {
  const initial = profile?.username?.[0]?.toUpperCase() ?? '?'
  return (
    <div className={`${size} relative shrink-0 overflow-hidden rounded-full border border-white/10 bg-gradient-to-br from-violet-300/30 to-indigo-400/20`}>
      {profile?.profilePic ? (
        <img src={profile.profilePic} alt="" className="h-full w-full object-cover" />
      ) : (
        <span className="flex h-full w-full items-center justify-center font-display text-sm font-bold text-violet-100">{initial}</span>
      )}
      <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-[#111218] bg-emerald-400" />
    </div>
  )
}

function ChatSection({ theme, onToggleTheme }) {
  const [message, setMessage] = useState('')
  const [isMenuClicked, setIsMenuClicked] = useState(false)
  const [emojiSelected, setEmojiSelected] = useState(false)
  const [sendError, setSendError] = useState('')
  const user = useSelector((state) => state.user.user)
  const isChatOpened = useSelector((state) => state.user.isChatOpened)
  const { receiverProfile, setReceiverProfile, addMessages } = useCurrentChat()
  const dispatch = useDispatch()
  const { stompClient, connected } = useWebSocket()
  const isSelfChat = receiverProfile?.isSelfChat || receiverProfile?.userId === user?.userId
  const ThemeIcon = theme === 'dark' ? Sun : Moon

  const handleSendMessage = async (event) => {
    event?.preventDefault()
    const content = message.trim()
    if (!content || !receiverProfile || !user) return

    setSendError('')
    try {
      await addMessages({
        senderId: user.userId,
        receiverId: receiverProfile.userId,
        senderName: user.username,
        receiverName: receiverProfile.username,
        content,
      })
      setMessage('')
      setEmojiSelected(false)
    } catch (error) {
      setSendError(error.message || 'Message could not be sent. Check your connection and try again.')
    }
  }

  const handleBack = () => {
    dispatch(setCurrentChatRoom(null))
    dispatch(setIsChatOpened(false))
    setReceiverProfile(null)
  }

  const [typers, setTypers] = useState([])
  const typingTimeouts = useRef(new Map())

  useEffect(() => {
    const timeouts = typingTimeouts.current
    setTypers([])
    timeouts.forEach((timeoutId) => window.clearTimeout(timeoutId))
    timeouts.clear()
    if (!stompClient || !receiverProfile?.roomId || !isChatOpened) return undefined

    const subscription = stompClient.subscribe(
      `/topic/typing-status/${receiverProfile.roomId}`,
      (frame) => {
        const data = JSON.parse(frame.body)
        if (!data.typerName || data.typerName === user?.username) return
        const existingTimeout = timeouts.get(data.typerName)
        if (existingTimeout) window.clearTimeout(existingTimeout)
        setTypers((current) => {
          if (data.typing) {
            return current.includes(data.typerName) ? current : [...current, data.typerName]
          }
          return current.filter((name) => name !== data.typerName)
        })
        if (data.typing) {
          timeouts.set(
            data.typerName,
            window.setTimeout(() => {
              timeouts.delete(data.typerName)
              setTypers((current) => current.filter((name) => name !== data.typerName))
            }, 5000)
          )
        } else {
          timeouts.delete(data.typerName)
        }
      }
    )
    return () => {
      subscription.unsubscribe()
      timeouts.forEach((timeoutId) => window.clearTimeout(timeoutId))
      timeouts.clear()
    }
  }, [stompClient, user?.username, receiverProfile?.roomId, isChatOpened])

  return (
    <section
      className={`relative min-w-0 flex-1 flex-col bg-[#0d0e14]/75 ${
        isChatOpened ? 'flex' : 'hidden md:flex'
      }`}
      onClick={() => setIsMenuClicked(false)}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -right-36 top-[-12rem] h-[28rem] w-[28rem] rounded-full bg-violet-500/[0.055] blur-[110px]" />
        <div className="absolute bottom-[-18rem] left-1/3 h-[28rem] w-[28rem] rounded-full bg-sky-500/[0.04] blur-[110px]" />
      </div>

      {receiverProfile ? (
        <div className="relative flex h-full min-h-0 flex-col">
          <header className="relative z-20 flex h-[76px] shrink-0 items-center justify-between border-b border-white/[0.07] bg-[#101117]/75 px-4 backdrop-blur-xl sm:px-7">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                aria-label="Back to conversations"
                onClick={handleBack}
                className="mr-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-400 transition hover:bg-white/[0.06] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-300 md:hidden"
              >
                <ArrowLeft size={19} />
              </button>
              <Avatar profile={receiverProfile} />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="truncate text-sm font-semibold text-slate-100">{isSelfChat ? 'My notes' : receiverProfile.username}</h1>
                  {isSelfChat && <span className="rounded-full border border-violet-200/10 bg-violet-200/[0.07] px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-violet-200">Only you</span>}
                </div>
                <div className="mt-1 flex items-center gap-1.5">
                  {receiverProfile.roomId ? (
                    <TypingStatus typers={typers} message={message} />
                  ) : (
                    <span className="text-[11px] text-slate-500">{isSelfChat ? 'A private place for thoughts' : 'Start a new conversation'}</span>
                  )}
                  {!isSelfChat && receiverProfile.roomId && typers.length === 0 && (
                    <span className="inline-flex items-center gap-1 text-[10px] text-slate-500">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Available
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <span className={`mr-2 hidden items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[10px] sm:inline-flex ${
                connected
                  ? 'border-emerald-300/10 bg-emerald-300/[0.05] text-emerald-200/80'
                  : 'border-amber-300/10 bg-amber-300/[0.05] text-amber-200/80'
              }`}>
                <span className={`h-1.5 w-1.5 rounded-full ${connected ? 'bg-emerald-300' : 'bg-amber-300'}`} />
                {connected ? 'Live connection' : 'Reconnecting'}
              </span>
              <button
                type="button"
                aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                onClick={onToggleTheme}
                className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 transition hover:bg-white/[0.06] hover:text-violet-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-300 md:hidden"
              >
                <ThemeIcon size={18} />
              </button>
              <div className="relative">
                <button
                  type="button"
                  aria-label="Conversation options"
                  aria-expanded={isMenuClicked}
                  onClick={(event) => {
                    event.stopPropagation()
                    setIsMenuClicked((current) => !current)
                  }}
                  className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 transition hover:bg-white/[0.06] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-300"
                >
                  <Ellipsis size={20} />
                </button>
                <AnimatePresence>
                  {isMenuClicked && (
                    <Motion.div
                      initial={{ opacity: 0, y: -5, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -5, scale: 0.98 }}
                      transition={{ duration: 0.16 }}
                      className="absolute right-0 top-12 z-50 w-48 rounded-2xl border border-white/10 bg-[#181920]/95 p-2 shadow-2xl backdrop-blur-xl"
                      onClick={(event) => event.stopPropagation()}
                    >
                      <div className="flex items-center gap-2 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                        <Info size={12} /> Conversation
                      </div>
                      <button type="button" className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-xs text-slate-300 transition hover:bg-white/[0.06]">
                        <UserRound size={14} /> {isSelfChat ? 'Personal space' : 'Contact details'}
                      </button>
                      <div className="my-1 border-t border-white/[0.07]" />
                      <p className="flex items-center gap-2 px-3 py-2 text-[10px] leading-4 text-slate-500">
                        <ShieldCheck size={13} className="shrink-0 text-emerald-300/70" />
                        {isSelfChat ? 'Only you can see these notes.' : 'A space for a thoughtful conversation.'}
                      </p>
                    </Motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </header>

          <div className="relative min-h-0 flex-1">
            <ChatMessages />
          </div>

          <footer className="relative z-10 shrink-0 border-t border-white/[0.06] bg-[#101117]/55 px-3 py-3 backdrop-blur-xl sm:px-6 sm:py-4">
            {sendError && (
              <p role="alert" className="mx-auto mb-2 max-w-4xl rounded-xl border border-rose-300/15 bg-rose-300/[0.06] px-3 py-2 text-xs text-rose-200">
                {sendError}
              </p>
            )}
            <form onSubmit={handleSendMessage} className="relative mx-auto flex max-w-4xl items-end gap-2 rounded-2xl border border-white/[0.09] bg-[#171820] p-2 shadow-[0_8px_35px_rgba(0,0,0,0.16)] transition focus-within:border-violet-200/25 focus-within:ring-4 focus-within:ring-violet-300/[0.045]">
              <div className="relative">
                <button
                  type="button"
                  aria-label="Add emoji"
                  aria-expanded={emojiSelected}
                  onClick={() => setEmojiSelected((current) => !current)}
                  className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition hover:bg-white/[0.06] hover:text-violet-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-300"
                >
                  <Smile size={19} />
                </button>
                {emojiSelected && (
                  <div className="absolute bottom-14 left-0 z-50 overflow-hidden rounded-2xl border border-white/10 shadow-2xl">
                    <EmojiPicker
                      height={350}
                      onEmojiClick={(emoji) => setMessage((current) => current + emoji.emoji)}
                      theme={theme}
                    />
                  </div>
                )}
              </div>
              <textarea
                aria-label="Write a message"
                className="max-h-32 min-h-10 flex-1 resize-none bg-transparent px-2 py-2.5 text-sm leading-5 text-slate-100 outline-none placeholder:text-slate-600"
                placeholder={isSelfChat ? 'Leave a note for yourself…' : 'Write something thoughtful…'}
                value={message}
                rows={1}
                onChange={(event) => setMessage(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !event.shiftKey) {
                    event.preventDefault()
                    handleSendMessage(event)
                  }
                }}
              />
              <span className="hidden items-center gap-1 pr-1 text-[10px] text-slate-600 lg:flex">
                Shift + Enter for a new line <ChevronDown size={12} />
              </span>
              <button
                type="submit"
                aria-label="Send message"
                disabled={!message.trim() || !connected}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-300 text-[#17131e] shadow-[0_4px_18px_rgba(167,139,250,0.16)] transition hover:bg-violet-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-200 disabled:cursor-not-allowed disabled:bg-white/[0.06] disabled:text-slate-600 disabled:shadow-none"
              >
                <Send size={16} className="translate-x-[-1px]" />
              </button>
            </form>
            <p className="mx-auto mt-2 hidden max-w-4xl items-center justify-center gap-1.5 text-[10px] text-slate-600 sm:flex">
              <Check size={11} className="text-emerald-300/70" /> A little space for words that matter
            </p>
          </footer>
        </div>
      ) : (
        <div className="relative flex h-full flex-1 flex-col items-center justify-center overflow-hidden px-6 text-center">
          <Motion.div
            aria-hidden="true"
            animate={{ scale: [1, 1.08, 1], opacity: [0.35, 0.55, 0.35] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute h-80 w-80 rounded-full bg-violet-500/10 blur-[90px]"
          />
          <Motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="relative flex max-w-md flex-col items-center"
          >
            <span className="mb-6 flex h-16 w-16 items-center justify-center rounded-[1.4rem] border border-violet-200/10 bg-violet-200/[0.06] text-violet-200 shadow-[0_12px_60px_rgba(139,92,246,0.12)]">
              <MessageCircle size={27} strokeWidth={1.5} />
            </span>
            <span className="mb-3 inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-violet-200/70">
              <Sparkles size={12} /> Make room for connection
            </span>
            <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">Good conversations start small.</h1>
            <p className="mt-3 max-w-sm text-sm leading-6 text-slate-500">
              Choose someone to catch up with, or open your personal notes. Chatty keeps the space simple so the conversation can take center stage.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-2 text-[11px] text-slate-500">
              <span className="rounded-full border border-white/[0.08] bg-white/[0.025] px-3 py-1.5">Real-time messages</span>
              <span className="rounded-full border border-white/[0.08] bg-white/[0.025] px-3 py-1.5">Typing presence</span>
              <span className="rounded-full border border-white/[0.08] bg-white/[0.025] px-3 py-1.5">Read receipts</span>
            </div>
          </Motion.div>
        </div>
      )}
    </section>
  )
}

export default ChatSection
