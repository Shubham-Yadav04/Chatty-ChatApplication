import React from 'react'

import { useDispatch } from 'react-redux'
import { setCurrentChatRoom, setIsChatOpened } from '../utils/UserRedux/UserSlice.jsx'
import { useCurrentChat } from '../utils/CurrentChatContext.jsx'
import Avatar from './ChatSection/Avatar.jsx'

function Profiles(props) {
  const { setReceiverProfile } = useCurrentChat()
  const dispatch = useDispatch()
  const isSelfChat = props.isSelfChat === true

  const handleProfileSelection = () => {
    setReceiverProfile(props)
    dispatch(setIsChatOpened(true))
    dispatch(setCurrentChatRoom(props))
  }

  return (
    <button
      type="button"
      onClick={handleProfileSelection}
      className="group flex min-h-[68px] w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition hover:bg-white/[0.045] focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-300"
    >
      <span className={`relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border ${
        isSelfChat ? 'border-violet-200/15 bg-violet-200/[0.08]' : 'border-white/[0.08] bg-white/[0.04]'
      }`}>
        {props.profilePic ? (
          <Avatar profile={{ username: props.username, profilePic: props.profilePic }} size="h-11 w-11" />
        ) : (
          <span className={`font-display text-sm font-bold ${isSelfChat ? 'text-violet-200' : 'text-slate-400'}`}>
            {isSelfChat ? <UserRound size={18} /> : (props.username?.[0]?.toUpperCase() ?? '?')}
          </span>
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center justify-between gap-2">
          <span className="truncate text-[13px] font-semibold text-slate-200 group-hover:text-white">
            {isSelfChat ? 'My notes' : props.username || 'Contact'}
          </span>
          {props.unreadMessageCount > 0 && (
            <span className="flex h-[19px] min-w-[19px] items-center justify-center rounded-full bg-violet-300 px-1 text-[9px] font-bold tabular-nums text-[#17131e]">
              {props.unreadMessageCount}
            </span>
          )}
        </span>
        <span className="mt-1 block truncate text-[11px] text-slate-500">
          {props.msg || (isSelfChat ? 'A private place for thoughts' : 'Start a conversation')}
        </span>
      </span>
      <span className="h-1.5 w-1.5 rounded-full bg-transparent transition group-hover:bg-violet-300/70" />
    </button>
  )
}

export default Profiles
