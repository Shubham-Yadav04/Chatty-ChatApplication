import React from 'react'
export default function Avatar({ profile, size = 'h-11 w-11' }) {
  const initial = profile?.username?.[0]?.toUpperCase() ?? '?'
  return (
    <div className={`${size} relative shrink-0 overflow-hidden rounded-full border border-white/10 bg-gradient-to-br from-violet-300/30 to-indigo-400/20`}>
      {profile?.profilePic ? (
        <img src={profile.profilePic} alt="" className="h-full w-full object-cover" />
      ) : (
        <span className="flex h-full w-full items-center justify-center font-display text-sm font-bold text-violet-100">{initial}</span>
      )}
    </div>
  )
}