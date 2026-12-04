import React, { createContext, useCallback, useContext, useRef, useEffect, useState } from 'react';
import { Client } from "@stomp/stompjs";
import SockJS from 'sockjs-client';
import { useSelector } from 'react-redux';

import { useQueryClient } from '@tanstack/react-query';

const WebSocketContext = createContext(null);
const statusRank = { SENT: 0, DELIVERED: 1, SEEN: 2 };
export const WebSocketProvider = ({ children }) => {
  const [stompClient, setStompClient] = useState(null);
  const [connected, setConnected] = useState(false);
  const currentChatRoom = useSelector((state) => state.user.currentChatRoom);
  const user = useSelector((state) => state.user?.user);
  const queryClient = useQueryClient();
  const clientRef = useRef(null);
  const connectWebSocket = useCallback(() => {
    if (clientRef.current) return;

    const client = new Client({
      webSocketFactory: () => new SockJS(`${import.meta.env.VITE_BACKEND_URI}ws`),
      reconnectDelay: 5000,
      onConnect: () => {
        setConnected(true);
        setStompClient(client);
      },
      onDisconnect: () => {
        setConnected(false);
        setStompClient(null);
      },
      onWebSocketClose: () => {
        setConnected(false);
      },
      onStompError: (frame) => {
        console.error("STOMP error:", frame);
      },
    });
    clientRef.current = client;
    client.activate();
}, []);
const currentRoomRef = useRef(null);
const userRef = useRef(null);
useEffect(() => {
  currentRoomRef.current = currentChatRoom;
}, [currentChatRoom]);
useEffect(() => {
  userRef.current = user;
}, [user]);
useEffect(() => {
  if (!stompClient?.connected) return undefined;
  const messageSubscription = stompClient.subscribe("/user/queue/message", (msg) => {
    const data = JSON.parse(msg.body);
    const roomId = data.roomId;
    const currentUserId = userRef.current?.userId;
    const cachedRoom = queryClient.getQueryData(["chatroom", roomId]);
    const cachedMessages = cachedRoom?.messages ?? [];
    const isNewMessage = !cachedMessages.some((message) =>
      (data.messageId && message.messageId === data.messageId) ||
      (data.clientTempId && message.clientTempId === data.clientTempId)
    );
    const isSelfMessage =
      data.senderId === data.receiverId && data.receiverId === currentUserId;
    const isCurrentRoom = roomId === currentRoomRef.current?.roomId || isSelfMessage;
    data.status = isCurrentRoom ? "SEEN" : "DELIVERED";

    if (cachedRoom) {
      queryClient.setQueryData(["chatroom", roomId], (old) => {
        const messages = old?.messages ?? [];
        const index = messages.findIndex((message) =>
          (data.clientTempId && message.clientTempId === data.clientTempId) ||
          (data.messageId && message.messageId === data.messageId)
        );
        const nextMessages = [...messages];
        if (index >= 0) {
          nextMessages[index] = { ...nextMessages[index], ...data };
        } else {
          nextMessages.push(data);
        }
        const unseenMessages = old?.unseenMessages ?? [];
        return {
          ...old,
          messages: nextMessages,
          unseenMessages: isCurrentRoom
            ? unseenMessages.filter((message) => message.messageId !== data.messageId)
            : [
                ...unseenMessages.filter((message) => message.messageId !== data.messageId),
                data,
              ],
        };
      });
    }
    if (!cachedRoom && roomId === currentRoomRef.current?.roomId) {
  void queryClient.invalidateQueries({
    queryKey: ["chatroom", roomId],
    exact: true,
  });
}

    queryClient.setQueryData(["chatList", currentUserId], (old = []) =>
      old.map((chat) => {
        if (chat.roomId !== roomId) return chat;
        return {
          ...chat,
          lastMessage: data.content,
          ...(isCurrentRoom
            ? {}
            : { unreadMessageCount: (chat.unreadMessageCount ?? 0) + Number(isNewMessage) }),
        };
      })
    );

    stompClient.publish({
      destination: isCurrentRoom ? "/app/ack-message-seen" : "/app/ack-message-delivery",
      body: JSON.stringify({
        messageId: data.messageId,
        senderId: data.senderId,
        clientTempId: data.clientTempId,
        status: data.status,
        roomId,
      }),
    });
  });

  const ackSubscription = stompClient.subscribe("/user/queue/message-ack", (msg) => {
    const data = JSON.parse(msg.body);
    queryClient.setQueryData(["chatroom", data.roomId], (old) => {
      if (!old) return old;
      return {
        ...old,
        messages: (old.messages ?? []).map((message) => {
          const matchesMessage =
            (data.clientTempId && message.clientTempId === data.clientTempId) ||
            (data.messageId && message.messageId === data.messageId);
          if (!matchesMessage) return message;
          const currentRank = statusRank[message.status] ?? 0;
          const incomingRank = statusRank[data.status] ?? currentRank;
          return {
            ...message,
            ...(data.messageId ? { messageId: data.messageId } : {}),
            status: incomingRank >= currentRank ? data.status : message.status,
          };
        }),
      };
    });
  });

  return () => {
    messageSubscription.unsubscribe();
    ackSubscription.unsubscribe();
  };
}, [connected, queryClient, stompClient])


  const disconnectWebSocket = () => {
    if (clientRef.current) {
      clientRef.current.deactivate();
      clientRef.current = null;
      setStompClient(null);
      setConnected(false);
    }
  };
  useEffect(() => {
    connectWebSocket();
    return () => {
      clientRef.current?.deactivate();
      clientRef.current = null;
    };
  }, [connectWebSocket]);
  return (
    <WebSocketContext.Provider value={{ stompClient, connected, disconnectWebSocket }}>
      {children}
    </WebSocketContext.Provider>
  );
};
export const useWebSocket = () => useContext(WebSocketContext);