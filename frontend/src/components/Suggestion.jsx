import React, { useEffect, useState } from 'react'
import Profiles from './Profiles'
import axios from 'axios'
import { useSelector } from 'react-redux'
import { motion as Motion } from 'motion/react'
import { Search, UsersRound } from 'lucide-react'
import InviteByEmail from './InviteByEmail'

export default function AddFriends() {
  const [suggestions, setSuggestions] = useState([])
  const [search, setSearch] = useState('')
  const [searchError, setSearchError] = useState('')
  const user = useSelector((state) => state.user.user)

  useEffect(() => {
    const query = search.trim()
    if (!query) {
      setSuggestions([])
      setSearchError('')
      return undefined
    }

    let active = true
    const timer = setTimeout(async () => {
      try {
        setSearchError('')
        const response = await axios.get(
          `${import.meta.env.VITE_BACKEND_URI}user/search/email/${encodeURIComponent(query)}`,
          { withCredentials: true }
        )
        if (active) setSuggestions(response.data)
      } catch {
        if (active) setSearchError('Search is unavailable right now. Try again.')
      }
    }, 350)

    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [search])

  const results = suggestions.filter((suggestion) => suggestion.email !== user?.email)

  return (
    <Motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      className="flex min-h-full flex-col px-3 py-5"
    >
      <div className="px-2">
        <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-2xl border border-sky-200/10 bg-sky-200/[0.06] text-sky-200">
          <UsersRound size={19} />
        </div>
        <h2 className="font-display text-lg font-bold text-white">Find your people</h2>
        <p className="mt-1.5 text-xs leading-5 text-slate-500">
          Search by email and start a conversation that matters.
        </p>
      </div>

      <label className="relative mt-5 block">
        <span className="sr-only">Search users by email</span>
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by email…"
          className="min-h-11 w-full rounded-xl border border-white/[0.08] bg-white/[0.035] pl-10 pr-3 text-xs text-slate-100 outline-none transition placeholder:text-slate-600 focus:border-violet-200/30 focus:bg-white/[0.05] focus:ring-4 focus:ring-violet-300/[0.04]"
        />
      </label>

      <div className="mt-5 flex flex-col gap-1">
        {searchError ? (
          <p role="alert" className="px-3 py-4 text-xs leading-5 text-rose-200/80">{searchError}</p>
        ) : results.length > 0 ? (
          results.map((suggestion) => (
            <Profiles
              key={suggestion.userId}
              username={suggestion.username}
              userId={suggestion.userId}
              profilePic={suggestion.profilePic}
              msg={suggestion.email}
            />
          ))
        ) : suggestions.length > 0 ? (
          <p className="px-3 py-5 text-xs text-slate-500">That’s your Chatty account.</p>
        ) : search.trim() ? (
          <div className="px-3 py-5">
            <p className="text-xs text-slate-500">No people found for that email.</p>
            <InviteByEmail email={search.trim()} compact />
          </div>
        ) : (
          <div className="mt-5 rounded-2xl border border-dashed border-white/[0.08] px-4 py-6 text-center">
            <p className="text-xs font-medium text-slate-400">Start with an email address</p>
            <p className="mt-1 text-[11px] leading-5 text-slate-600">Your next good conversation might be one search away.</p>
          </div>
        )}
      </div>
    </Motion.div>
  )
}
