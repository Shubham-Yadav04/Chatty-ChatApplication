import React from 'react'
import Profiles from './Profiles'
import { useQuery } from '@tanstack/react-query';
import { useSelector } from 'react-redux';
import {motion as Motion} from "motion/react"
import axios from 'axios';
function ChatList() { 
const user = useSelector(state=>state.user.user);
const userId=user?.userId;
 const fetchChatrooms = async (userId) => {
      const response = await axios.get(`${import.meta.env.VITE_BACKEND_URI}chatroom/user/${userId}`, {
        withCredentials: true,
      });
      return response.data;
  }

const {isLoading,isError,data:chatList=[]}=useQuery({
  queryKey:["chatList",userId],
  queryFn:()=>fetchChatrooms(userId),
  enabled:!!userId,
  refetchOnWindowFocus:false,
  retry:2,
  staleTime:Infinity
})
const selfChatRoom = chatList.find((chat) =>
  chat.participants?.length === 1 &&
  chat.participants[0].userId === userId
);

if(isLoading) return <div className='flex h-full w-full items-center justify-center text-xs text-slate-500'>Loading conversations…</div>
if(isError) return <div className='flex h-full w-full items-center justify-center px-6 text-center text-xs text-slate-500'>Couldn’t load conversations. Try again in a moment.</div>
  return (
 
    !user?
    <Motion.div className='flex h-full w-full items-center justify-center overflow-hidden text-sm font-medium text-slate-400'
    initial={{opacity:0 ,x:-50}} animate={{opacity:1,x:0}} exit={{opacity:0,x:-50}}
    
    > Loading ....</Motion.div>
    
    :
     <Motion.div className='flex h-full w-full flex-col px-2 py-4'
      initial={{opacity:0 ,y:-10}} animate={{opacity:1,y:0}} transition={{duration:.7}}
      >
      <div className="mb-3 flex items-center justify-between px-3">
        <div>
          <h1 className='font-display text-xl font-bold tracking-tight text-white'>Your conversations</h1>
          <p className="mt-1 text-[11px] text-slate-500">Pick up where you left off</p>
        </div>
        <span className="rounded-full border border-white/[0.07] bg-white/[0.025] px-2.5 py-1 text-[10px] font-medium text-slate-500">{chatList.length} chats</span>
      </div>
      <div className='chat-scroll flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto px-1 pb-3'>
        <Profiles
          username="Myself"
          msg={selfChatRoom?.lastMessage ?? "Message yourself"}
          profilePic={user.profilePic}
          userId={userId}
          roomId={selfChatRoom?.roomId}
          isSelfChat
          unreadMessageCount={selfChatRoom?.unreadMessageCount ?? 0}
        />
      {chatList.filter((chat) => !(
      chat.participants?.length === 1 &&
      chat.participants[0].userId === userId
    )).map((chatProfile) => {
        const freind= chatProfile.participants?.find((u)=>u.userId !== user.userId)
        if (!freind) return null;
        return(
        <Profiles key={chatProfile.roomId} username={freind.username} unreadMessageCount={chatProfile.unreadMessageCount} roomId={chatProfile.roomId} msg={chatProfile.lastMessage} userId={freind.userId} profilePic={freind.profilePic}/>
        )
      })}
      </div>
    </Motion.div>

  )
  
  
}


export default ChatList;
