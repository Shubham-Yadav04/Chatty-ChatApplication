import { createContext } from "react";
import { useState,  } from "react";
import axios from "axios";
import { useContext } from "react";
import { useDispatch } from "react-redux";

import { useWebSocket } from "./WebSocketContext";
import { useQueryClient } from "@tanstack/react-query";
import { useSelector } from "react-redux";
import { setCurrentChatRoom } from "./UserRedux/UserSlice.jsx";

const CurrentChatContext = createContext();

export const CurrentChatProvider = ({ children }) => {
  const { stompClient } = useWebSocket();
  const [receiverProfile, setReceiverProfile] = useState(null);
  const user = useSelector(state=>state.user.user);
  const userId = user?.userId;
  const dispatch = useDispatch();
  const queryClient = useQueryClient();

  async function addMessages(msg) {
    if (!receiverProfile || !userId) {
      throw new Error("Select a chat before sending a message.");
    }
    if (!stompClient?.connected) {
      throw new Error("The chat connection is not ready yet.");
    }

    let roomId = receiverProfile.roomId;
    let message = {
      ...msg,
      senderId: userId,
      clientTempId: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      status: "SENT",
      date: new Date(),
    };

    if (!roomId) {
      const response = await axios.post(
        `${import.meta.env.VITE_BACKEND_URI}create.room`,
        message,
        { withCredentials: true }
      );
      roomId = response.data;
      if (typeof roomId !== "string" || !roomId) {
        throw new Error("The server did not return a chat room ID.");
      }

      const updatedProfile = { ...receiverProfile, roomId };
      setReceiverProfile(updatedProfile);
      dispatch(setCurrentChatRoom(updatedProfile));

      const selfChat = receiverProfile.userId === userId;
      const participants = selfChat
        ? [{ userId, username: user.username, profilePic: user.profilePic }]
        : [
            { userId, username: user.username, profilePic: user.profilePic },
            {
              userId: receiverProfile.userId,
              username: receiverProfile.username,
              profilePic: receiverProfile.profilePic,
            },
          ];
      const newRoom = {
        roomId,
        isGroupChat: false,
        createdAt: new Date().toISOString(),
        participants,
        lastMessage: message.content,
        unreadMessageCount: 0,
      };
      queryClient.setQueryData(["chatList", userId], (old = []) => [
        ...old.filter((chat) => chat.roomId !== roomId),
        newRoom,
      ]);
    }

    message = { ...message, roomId };
    queryClient.setQueryData(["chatroom", roomId], (old) => ({
      ...(old || {}),
      messages: [...(old?.messages || []), message],
      lastMessage: message.content,
    }));
    queryClient.setQueryData(["chatList", userId], (old = []) =>
      old.map((chat) =>
        chat.roomId === roomId
          ? { ...chat, lastMessage: message.content }
          : chat
      )
    );
    stompClient.publish({
      destination: "/app/private-message",
      body: JSON.stringify(message),
    });
  }
  const removeMessages = async (msg) => {
 

    // now while delete messages the messages will only be removed for the client not for the server the message will still be in the server for the other person
    await axios.post(
      `${import.meta.env.VITE_BACKEND_URI}message/delete`,
      {
        // sender: user.username,
        reciever: receiverProfile.username,
        message: msg.message,
      },
      { withCredentials: true }
    );
  };

  return (
    <CurrentChatContext.Provider
      value={{
        receiverProfile,
        setReceiverProfile,
        addMessages,
        removeMessages,
      }}
    >
      {children}
    </CurrentChatContext.Provider>
  );
};

export const useCurrentChat = () => useContext(CurrentChatContext);
