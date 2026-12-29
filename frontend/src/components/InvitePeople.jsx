import { MailPlus } from 'lucide-react'
import InviteByEmail from './InviteByEmail'

export default function InvitePeople() {
  return (
    <div className="flex min-h-full flex-col px-5 py-6">
      <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-violet-200/10 bg-violet-200/[0.06] text-violet-200">
        <MailPlus size={19} />
      </div>
      <h2 className="mt-4 font-display text-lg font-bold text-white">Bring someone to Chatty</h2>
      <p className="mt-1.5 max-w-sm text-xs leading-5 text-slate-500">
        Send a personal invitation. Once they sign in with the invited email, your conversation will be ready.
      </p>
      <InviteByEmail />
    </div>
  )
}
