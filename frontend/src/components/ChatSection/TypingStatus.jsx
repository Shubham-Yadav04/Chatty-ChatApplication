import { useCurrentChat } from "@/utils/CurrentChatContext";
import { useWebSocket } from "@/utils/WebSocketContext";
import { motion as Motion } from "motion/react";
import React, { useCallback, useEffect } from "react";
import { useSelector } from "react-redux";

function AnimatedDots() {
  return (
    <span aria-hidden="true" className="flex items-center gap-1">
      {[0, 1, 2].map((dot) => (
        <Motion.span
          key={dot}
          animate={{ opacity: [0.35, 1, 0.35] }}
          transition={{ duration: 1, repeat: Infinity, delay: dot * 0.2 }}
          className="h-1 w-1 rounded-full bg-violet-200"
        />
      ))}
    </span>
  );
}

function TypingStatus({ typers, message }) {
  const { stompClient } = useWebSocket();
  const { receiverProfile } = useCurrentChat();
  const user = useSelector((state) => state.user.user);
  const isSelfChat = receiverProfile?.userId === user?.userId;
  const isTyping = message.trim().length > 0;

  const sendTyping = useCallback((typing) => {
    if (!stompClient?.connected || !receiverProfile?.roomId || isSelfChat || !user?.username) return;
    stompClient.publish({
      destination: "/app/typing-status",
      body: JSON.stringify({
        typerName: user.username,
        chatroomId: receiverProfile.roomId,
        typing,
      }),
    });
  }, [stompClient, receiverProfile?.roomId, isSelfChat, user?.username]);

  useEffect(() => {
    sendTyping(isTyping);
    return () => sendTyping(false);
  }, [isTyping, sendTyping]);

  useEffect(() => {
    if (!isTyping) return undefined;
    const intervalId = window.setInterval(() => sendTyping(true), 2000);
    return () => window.clearInterval(intervalId);
  }, [isTyping, sendTyping]);

  if (typers.length === 0 || isSelfChat) return null;

  return (
    <span className="inline-flex items-center gap-1.5 text-[10px] font-medium text-violet-200/80">
      {`${typers.join(", ")} typing`}
      <AnimatedDots />
    </span>
  );
}

export default TypingStatus;
