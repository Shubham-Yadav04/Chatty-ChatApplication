import { useEffect, useRef, useState } from 'react'
import axios from 'axios'
import { useNavigate, useParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { MessageCircle } from 'lucide-react'
import { beginOAuthLogin } from '../utils/auth'

export default function InvitePage() {
  const { token } = useParams()
  const user = useSelector((state) => state.user.user)
  const authStatus = useSelector((state) => state.user.authStatus)
  const navigate = useNavigate()
  const started = useRef(false)
  const [error, setError] = useState('')
  const [canSwitchAccount, setCanSwitchAccount] = useState(false)

  useEffect(() => {
    if (!user || !token || started.current) return
    started.current = true
    axios.post(
      `${import.meta.env.VITE_BACKEND_URI}invites/${encodeURIComponent(token)}/accept`,
      {},
      { withCredentials: true }
    ).then(({ data }) => {
      window.localStorage.removeItem('chatty.oauthReturnTo')
      navigate('/home', { replace: true, state: { acceptedInvite: data } })
    }).catch((requestError) => {
      started.current = false
      setCanSwitchAccount(requestError.response?.status === 403)
      setError(
        requestError.response?.data?.message ||
        requestError.response?.data?.detail ||
        'This invitation could not be accepted. Sign in with the email address that received it.'
      )
    })
  }, [navigate, token, user])

  const switchGoogleAccount = async () => {
    await axios.get(`${import.meta.env.VITE_BACKEND_URI}user/logout`, { withCredentials: true })
    beginOAuthLogin()
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#08090d] px-5 text-slate-100">
      <section className="w-full max-w-md rounded-3xl border border-white/[0.08] bg-[#111218] p-7 text-center shadow-2xl sm:p-9">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-300 text-[#17131e]">
          <MessageCircle size={24} />
        </span>
        <h1 className="mt-5 font-display text-2xl font-bold text-white">You’re invited to Chatty</h1>
        {authStatus === 'loading' ? (
          <p className="mt-3 text-sm text-slate-400">Checking your sign-in…</p>
        ) : user ? (
          <p className="mt-3 text-sm text-slate-400">Connecting you and opening your conversation…</p>
        ) : (
          <>
            <p className="mt-3 text-sm leading-6 text-slate-400">
              Sign in with the email address that received this invite to connect and start chatting.
            </p>
            <button
              type="button"
              onClick={() => beginOAuthLogin()}
              className="mt-6 min-h-11 rounded-xl bg-violet-300 px-5 text-sm font-bold text-[#17131e] transition hover:bg-violet-200"
            >
              Sign in with Google
            </button>
          </>
        )}
        {error && <p role="alert" className="mt-4 text-xs leading-5 text-rose-200">{error}</p>}
        {canSwitchAccount && (
          <button
            type="button"
            onClick={switchGoogleAccount}
            className="mt-4 min-h-10 rounded-xl border border-white/10 px-4 text-xs font-semibold text-slate-200 transition hover:bg-white/[0.05]"
          >
            Sign in with a different Google account
          </button>
        )}
      </section>
    </main>
  )
}
