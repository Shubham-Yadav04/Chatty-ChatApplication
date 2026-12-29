import { useEffect, useState } from 'react'
import ChatSection from './ChatSection/ChatSection'
import ChatList from './ChatList'
import Suggestion from './Suggestion'
import UserProfileDashboard from './dashbaord/UserProfileDashBoard'
import { MessageCircle, UserRound, UsersRound, LogOut, Sparkles, MailPlus, Moon, Sun } from 'lucide-react'
import { setUser, setCurrentChatRoom, setIsChatOpened } from '../utils/UserRedux/UserSlice'
import { useWebSocket } from '../utils/WebSocketContext'
import { useDispatch, useSelector } from 'react-redux'
import { motion as Motion } from 'motion/react'
import axios from 'axios'
import { useLocation, useNavigate } from 'react-router-dom'
import { useCurrentChat } from '../utils/CurrentChatContext'
import { useQueryClient } from '@tanstack/react-query'
import InvitePeople from './InvitePeople'

const sections = [
  { id: 1, label: 'Chats', Icon: MessageCircle },
  { id: 2, label: 'Discover', Icon: UsersRound },
  { id: 3, label: 'Invite', Icon: MailPlus },
  { id: 4, label: 'Profile', Icon: UserRound },
]

function Home() {
  const [loading, setLoading] = useState(true)
  const [theme, setTheme] = useState(() => {
    const savedTheme = window.localStorage.getItem('chatty.theme')
    if (savedTheme === 'light' || savedTheme === 'dark') return savedTheme
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
  })
  const [sectionValue, setSectionValue] = useState(() => {
    const requestedSection = Number(new URLSearchParams(window.location.search).get('section'))
    return sections.some((section) => section.id === requestedSection) ? requestedSection : 1
  })
  const dispatch = useDispatch()
  const location = useLocation()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { setReceiverProfile } = useCurrentChat()
  const isChatOpened = useSelector((state) => state.user.isChatOpened)
  const user = useSelector((state) => state.user.user)
  const { disconnectWebSocket } = useWebSocket()
  const ThemeIcon = theme === 'dark' ? Sun : Moon

  useEffect(() => {
    window.localStorage.setItem('chatty.theme', theme)
    document.documentElement.dataset.theme = theme
  }, [theme])

  useEffect(() => {
    if (user) setLoading(false)
  }, [user])

  useEffect(() => {
    const invite = location.state?.acceptedInvite
    if (!user || !invite?.roomId || !invite?.referrer) return

    const profile = { ...invite.referrer, roomId: invite.roomId }
    setReceiverProfile(profile)
    dispatch(setCurrentChatRoom(profile))
    dispatch(setIsChatOpened(true))
    setSectionValue(1)
    queryClient.invalidateQueries({ queryKey: ['chatList', user.userId] })
    navigate('/home', { replace: true, state: null })
  }, [dispatch, location.state, navigate, queryClient, setReceiverProfile, user])

  const handleLogout = async () => {
    const response = await axios.get(`${import.meta.env.VITE_BACKEND_URI}user/logout`, {
      withCredentials: true,
    })
    disconnectWebSocket()
    if (response.data.Authenticated === 'false') dispatch(setUser(null))
  }

  const activeSection = sections.find((section) => section.id === sectionValue)
  const ActiveIcon = activeSection?.Icon ?? MessageCircle

  if (!user || loading) {
    return (
      <main data-theme={theme} className="workspace-shell flex min-h-screen items-center justify-center text-sm text-slate-400">
        {!user ? 'Sign in to open your conversations.' : 'Getting your conversations ready…'}
      </main>
    )
  }

  const renderSection = () => {
    switch (sectionValue) {
      case 2:
        return <Suggestion />
      case 3:
        return <InvitePeople />
      case 4:
        return <UserProfileDashboard />
      default:
        return <ChatList />
    }
  }

  return (
    <main data-theme={theme} className="workspace-shell relative flex h-dvh min-h-[560px] overflow-hidden text-slate-100">
      <div aria-hidden="true" className="pointer-events-none absolute -left-40 top-[-15rem] h-[32rem] w-[32rem] rounded-full bg-violet-600/[0.09] blur-[120px]" />
      <div aria-hidden="true" className="pointer-events-none absolute bottom-[-18rem] right-[-8rem] h-[34rem] w-[34rem] rounded-full bg-sky-500/[0.07] blur-[130px]" />

      <aside className="relative z-20 hidden w-[72px] shrink-0 flex-col items-center border-r border-white/[0.07] bg-[#0b0c11]/80 py-5 backdrop-blur-xl md:flex">
        <div className="mb-9 flex h-10 w-10 items-center justify-center rounded-2xl bg-violet-300 text-[#17131e] shadow-[0_6px_25px_rgba(167,139,250,0.2)]">
          <MessageCircle size={19} />
        </div>
        <nav aria-label="Workspace sections" className="flex flex-1 flex-col items-center gap-2">
          {sections.map((section) => (
            <button
              key={section.id}
              type="button"
              onClick={() => setSectionValue(section.id)}
              aria-label={section.label}
              aria-current={sectionValue === section.id ? 'page' : undefined}
              className={`group relative flex h-11 w-11 items-center justify-center rounded-2xl transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-300 ${
                sectionValue === section.id
                  ? 'bg-white/[0.09] text-violet-200'
                  : 'text-slate-500 hover:bg-white/[0.05] hover:text-slate-200'
              }`}
            >
              <section.Icon size={19} strokeWidth={1.8} />
              <span className="pointer-events-none absolute left-14 z-50 whitespace-nowrap rounded-lg border border-white/10 bg-[#171820] px-2.5 py-1.5 text-xs text-white opacity-0 shadow-xl transition group-hover:opacity-100">
                {section.label}
              </span>
            </button>
          ))}
        </nav>
        <div className="flex flex-col items-center gap-3">
          <button
            type="button"
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            onClick={() => setTheme((current) => current === 'dark' ? 'light' : 'dark')}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition hover:bg-white/[0.06] hover:text-violet-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-300"
          >
            <ThemeIcon size={18} />
          </button>
          <div className="h-9 w-9 overflow-hidden rounded-full border border-white/10 bg-white/[0.06]">
            {user.profilePic ? (
              <img src={user.profilePic} alt="" className="h-full w-full object-cover" />
            ) : (
              <span className="flex h-full w-full items-center justify-center text-xs font-bold text-violet-200">
                {user.username?.[0]?.toUpperCase() ?? 'Y'}
              </span>
            )}
          </div>
          <button
            type="button"
            aria-label="Sign out"
            onClick={handleLogout}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition hover:bg-rose-400/10 hover:text-rose-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-300"
          >
            <LogOut size={18} />
          </button>
        </div>
      </aside>

      <section
        className={`relative z-10 flex min-w-0 flex-1 flex-col md:flex-row ${
          isChatOpened ? 'pb-0' : 'pb-[68px] md:pb-0'
        }`}
      >
        <div
          className={`relative flex min-w-0 flex-col border-white/[0.07] md:w-[320px] md:shrink-0 md:border-r lg:w-[360px] ${
            isChatOpened ? 'hidden md:flex' : 'flex w-full'
          }`}
        >
          <header className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-300/10 text-violet-200 md:hidden">
                <ActiveIcon size={18} />
              </span>
              <div>
                <p className="font-display text-sm font-bold text-white">{activeSection?.label ?? 'Chats'}</p>
                <p className="mt-0.5 text-[11px] text-slate-500">A calm corner of your day</p>
              </div>
            </div>
            <span className="hidden items-center gap-1.5 rounded-full border border-white/[0.07] bg-white/[0.025] px-2.5 py-1.5 text-[10px] font-medium text-slate-500 lg:inline-flex">
              <Sparkles size={11} className="text-violet-300" /> Chatty space
            </span>
          </header>
          <Motion.div
            key={sectionValue}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
            className="min-h-0 flex-1 overflow-y-auto chat-scroll"
          >
            {renderSection()}
          </Motion.div>
        </div>

        <ChatSection
          theme={theme}
          onToggleTheme={() => setTheme((current) => current === 'dark' ? 'light' : 'dark')}
        />
      </section>

      <nav aria-label="Mobile workspace sections" className={`${isChatOpened ? 'hidden' : 'fixed'} bottom-0 left-0 right-0 z-30 flex h-[68px] items-center justify-around border-t border-white/[0.08] bg-[#0c0d13]/95 px-1 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden`}>
        {sections.map((section) => (
          <button
            key={section.id}
            type="button"
            onClick={() => setSectionValue(section.id)}
            aria-label={section.label}
            aria-current={sectionValue === section.id ? 'page' : undefined}
            className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-1.5 text-[10px] font-medium transition ${
              sectionValue === section.id ? 'text-violet-200' : 'text-slate-500'
            }`}
          >
            <section.Icon size={19} strokeWidth={1.8} />
            {section.label}
          </button>
        ))}
        <button
          type="button"
          aria-label="Sign out"
          onClick={handleLogout}
          className="flex min-w-0 flex-1 flex-col items-center justify-center gap-1.5 text-[10px] font-medium text-slate-500 transition hover:text-rose-200"
        >
          <LogOut size={18} /> Sign out
        </button>
        <button
          type="button"
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          onClick={() => setTheme((current) => current === 'dark' ? 'light' : 'dark')}
          className="flex min-w-0 flex-1 flex-col items-center justify-center gap-1.5 text-[10px] font-medium text-slate-500 transition hover:text-violet-200"
        >
          <ThemeIcon size={18} /> Theme
        </button>
      </nav>
    </main>
  )
}

export default Home
