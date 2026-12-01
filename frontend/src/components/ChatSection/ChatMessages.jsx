import React, { useEffect, useMemo, useRef } from 'react'
import { useSelector } from 'react-redux'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { Check, CheckCheck, MessageCircle, Sparkles } from 'lucide-react'

function MessageStatus({ status }) {
  if (status === 'SEEN') {
    return <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#4c1d95]"><CheckCheck size={12} /> Seen</span>
  }
  if (status === 'DELIVERED') {
    return <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#35264f]"><CheckCheck size={12} /> Delivered</span>
  }
  return <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#35264f]"><Check size={12} /> Sent</span>
}

function ChatMessages() {
  const chatEndRef = useRef(null)
  const user = useSelector((state) => state.user.user)
  const currentChatRoom = useSelector((state) => state.user.currentChatRoom)
  const currentChatRoomId = currentChatRoom?.roomId
  const isSelfChat = currentChatRoom?.isSelfChat || currentChatRoom?.userId === user?.userId
  const queryClient = useQueryClient()

  const getCurrentChatMessages = async (roomId) => {
    const response = await axios.get(
      `${import.meta.env.VITE_BACKEND_URI}chatroom/messages/${roomId}`,
      { withCredentials: true }
    )
    const messages = response.data
    return {
      messages,
      unseenMessages: messages.filter(
        (message) =>
          message.senderId !== user?.userId &&
          (message.status === 'DELIVERED' || message.status === 'SENT')
      ),
    }
  }

  const { isLoading, isError, data: currentChatRoomMsg } = useQuery({
    queryKey: ['chatroom', currentChatRoomId],
    queryFn: ({ queryKey }) => getCurrentChatMessages(queryKey[1]),
    enabled: !!currentChatRoomId,
    refetchOnWindowFocus: false,
    staleTime: Infinity,
    retry: 2,
  })

  const markUnseenMessages = async ({ messages }) => {
    if (!messages?.length) return
    await axios.post(
      `${import.meta.env.VITE_BACKEND_URI}mark-message-seen`,
      messages,
      { withCredentials: true }
    )
  }

  const markSeenMutation = useMutation({
    mutationFn: markUnseenMessages,
    onSuccess: (_, { roomId, messages }) => {
      const seenIds = new Set(messages.map((message) => message.messageId))
      queryClient.setQueryData(['chatroom', roomId], (old) => {
        if (!old) return old
        return {
          ...old,
          messages: (old.messages ?? []).map((message) =>
            seenIds.has(message.messageId)
              ? { ...message, status: 'SEEN' }
              : message
          ),
          unseenMessages: (old.unseenMessages ?? []).filter(
            (message) => !seenIds.has(message.messageId)
          ),
        }
      })
    },
  })

  const attemptedSeenIds = useRef(new Set())
  const markSeen = markSeenMutation.mutate
  const markSeenPending = markSeenMutation.isPending
  const sortedMessages = useMemo(
    () => [...(currentChatRoomMsg?.messages ?? [])].sort(
      (first, second) => new Date(first.date) - new Date(second.date)
    ),
    [currentChatRoomMsg]
  )

  useEffect(() => {
    const unseen = (currentChatRoomMsg?.unseenMessages ?? []).filter((message) => {
      const key = `${currentChatRoomId}:${message.messageId ?? message.date}`
      return !attemptedSeenIds.current.has(key)
    })
    if (unseen.length > 0 && !markSeenPending) {
      unseen.forEach((message) => {
        attemptedSeenIds.current.add(`${currentChatRoomId}:${message.messageId ?? message.date}`)
      })
      markSeen({ roomId: currentChatRoomId, messages: unseen })
    }
    queryClient.setQueryData(['chatList', user?.userId], (old = []) =>
      old.map((chat) =>
        chat.roomId === currentChatRoomId
          ? { ...chat, unreadMessageCount: 0 }
          : chat
      )
    )
  }, [currentChatRoomMsg, currentChatRoomId, markSeen, markSeenPending, queryClient, user?.userId])

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [sortedMessages])

  if (isLoading) {
    return (
      <div className="flex h-full flex-col gap-5 overflow-hidden px-5 py-8 sm:px-8">
        <div className="mx-auto mt-8 w-fit rounded-full border border-white/[0.07] bg-white/[0.025] px-3 py-1.5 text-[10px] text-slate-500">Loading conversation…</div>
        {[0, 1, 2].map((item) => (
          <div key={item} className={`flex ${item % 2 ? 'justify-end' : 'justify-start'}`}>
            <div className="h-16 w-56 animate-pulse rounded-2xl bg-white/[0.035]" />
          </div>
        ))}
      </div>
    )
  }
  if (isError) {
    return (
      <div className="flex h-full items-center justify-center px-6 text-center">
        <div className="max-w-sm rounded-2xl border border-rose-300/10 bg-rose-300/[0.04] p-5">
          <p className="text-sm font-semibold text-slate-200">Couldn’t load this conversation</p>
          <p className="mt-1 text-xs leading-5 text-slate-500">Check your connection, then reopen the chat to try again.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="chat-scroll h-full overflow-y-auto px-4 py-6 sm:px-8 sm:py-8">
      <div className="mx-auto flex min-h-full w-full max-w-4xl flex-col">
        <div className="mb-7 flex justify-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.07] bg-white/[0.025] px-3 py-1.5 text-[10px] text-slate-500">
            <Sparkles size={11} className="text-violet-300/70" />
            {isSelfChat ? 'A private space for your thoughts' : 'This is the beginning of a good conversation'}
          </div>
        </div>

        {sortedMessages.length > 0 ? (
          <div className="flex flex-col gap-5">
            {sortedMessages.map((message, index) => {
              const isOwnMessage = message.senderId === user?.userId
              const previous = sortedMessages[index - 1]
              const showSender = !previous || previous.senderId !== message.senderId
              const messageTime = message.date
                ? new Date(message.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                : ''
              return (
                <div
                  key={message.messageId ?? message.clientTempId ?? `${message.date}-${index}`}
                  className={`flex w-full ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`flex max-w-[88%] items-end gap-2.5 sm:max-w-[72%] ${isOwnMessage ? 'flex-row-reverse' : ''}`}>
                    {!isOwnMessage && (
                      <div className={`mb-5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/[0.07] text-[10px] font-semibold text-slate-300 ${showSender ? 'opacity-100' : 'opacity-0'}`}>
                        {message.senderName?.[0]?.toUpperCase() ?? '?'}
                      </div>
                    )}
                    <div className={`flex min-w-0 flex-col ${isOwnMessage ? 'items-end' : 'items-start'}`}>
                      {showSender && !isSelfChat && (
                        <span className={`mb-1.5 px-1 text-[10px] font-medium text-slate-500 ${isOwnMessage ? 'text-right' : ''}`}>
                          {isOwnMessage ? 'You' : message.senderName}
                        </span>
                      )}
                      <div className={`rounded-2xl px-4 py-3 shadow-sm ${
                        isOwnMessage
                          ? 'rounded-br-md bg-violet-300 text-[#211b2b] shadow-violet-950/10'
                          : 'rounded-bl-md border border-white/[0.07] bg-[#191a22] text-slate-200'
                      }`}>
                        <p className="whitespace-pre-wrap break-words text-[13px] leading-[1.65] sm:text-sm">{message.content}</p>
                        <div className={`mt-2 flex items-center justify-end gap-2 ${isOwnMessage ? '' : 'text-slate-500'}`}>
                          <span className={`text-[10px] ${isOwnMessage ? 'text-[#35264f]/80' : 'text-slate-400'}`}>
                            {messageTime}
                          </span>
                          {isOwnMessage && <MessageStatus status={message.status} />}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center pb-12 text-center">
            <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/[0.07] bg-white/[0.025] text-slate-500">
              <MessageCircle size={20} />
            </span>
            <p className="text-sm font-medium text-slate-300">{isSelfChat ? 'Start with a note to yourself' : 'Say hello'}</p>
            <p className="mt-1 max-w-xs text-xs leading-5 text-slate-600">
              {isSelfChat ? 'Save a thought, a reminder, or something you want to come back to.' : 'A thoughtful first message can open up a great conversation.'}
            </p>
          </div>
        )}
        <div ref={chatEndRef} className="h-px shrink-0" />
      </div>
    </div>
  )
}

export default ChatMessages
