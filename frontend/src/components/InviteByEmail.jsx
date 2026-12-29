import { useState } from 'react'
import axios from 'axios'
import { MailPlus } from 'lucide-react'

export default function InviteByEmail({ email = '', compact = false }) {
  const [inviteEmail, setInviteEmail] = useState(email)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  const sendInvite = async (event) => {
    event.preventDefault()
    const address = (compact ? email : inviteEmail).trim()
    if (!address) return

    setSending(true)
    setStatus('')
    setError('')
    try {
      const response = await axios.post(
        `${import.meta.env.VITE_BACKEND_URI}user/invite`,
        { email: address },
        { withCredentials: true }
      )
      setStatus(response.data.message || 'Invitation email sent.')
      if (!compact) setInviteEmail('')
    } catch (requestError) {
      setError(
        (requestError.response?.status === 401
          ? 'Your sign-in has expired. Sign in again before sending an invite.'
          : null) ||
        requestError.response?.data?.message ||
        requestError.response?.data?.detail ||
        (requestError.response?.status === 409
          ? 'This email already has a Chatty account.'
          : 'The invitation could not be sent. Please try again.')
      )
    } finally {
      setSending(false)
    }
  }

  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((compact ? email : inviteEmail).trim())

  return (
    <form onSubmit={sendInvite} className={compact ? 'mt-3' : 'mt-5'}>
      {!compact && (
        <label className="block">
          <span className="mb-2 block text-xs font-medium text-slate-400">Email address</span>
          <input
            type="email"
            required
            maxLength={254}
            value={inviteEmail}
            onChange={(event) => setInviteEmail(event.target.value)}
            placeholder="friend@example.com"
            className="min-h-11 w-full rounded-xl border border-white/[0.08] bg-white/[0.035] px-3 text-sm text-slate-100 outline-none transition placeholder:text-slate-600 focus:border-violet-200/30 focus:ring-4 focus:ring-violet-300/[0.04]"
          />
        </label>
      )}
      {compact && <p className="text-[11px] text-slate-500">Invite {email} to join you on Chatty.</p>}
      <button
        type="submit"
        disabled={!validEmail || sending}
        className="mt-3 inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-violet-300 px-3.5 text-xs font-semibold text-[#17131e] transition hover:bg-violet-200 disabled:cursor-not-allowed disabled:opacity-45"
      >
        <MailPlus size={15} />
        {sending ? 'Sending invite…' : compact ? 'Send an invite' : 'Send invite email'}
      </button>
      {status && <p role="status" className="mt-3 text-xs leading-5 text-emerald-200">{status}</p>}
      {error && <p role="alert" className="mt-3 text-xs leading-5 text-rose-200">{error}</p>}
    </form>
  )
}
