package com.shubham.chat_server.controller;

import com.shubham.chat_server.DTO.MessageAckDTO;
import com.shubham.chat_server.DTO.MessageDTO;
import com.shubham.chat_server.Enum.MessageStatus;
import com.shubham.chat_server.model.ChatRoom;
import com.shubham.chat_server.model.Message;
import com.shubham.chat_server.model.User;
import com.shubham.chat_server.services.ChatRoomServices;
import com.shubham.chat_server.services.MessageServices;
import com.shubham.chat_server.services.UserService;
import org.junit.jupiter.api.Test;
import org.springframework.messaging.simp.SimpMessagingTemplate;

import java.security.Principal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class ChatroomSeenReceiptTest {
    @Test
    void markingMessagesSeenNotifiesTheirSenders() {
        MessageServices messageServices = mock(MessageServices.class);
        SimpMessagingTemplate messagingTemplate = mock(SimpMessagingTemplate.class);
        ChatroomController controller = new ChatroomController();
        controller.messageServices = messageServices;
        controller.messagingTemplate = messagingTemplate;

        User sender = user("sender-id");
        User receiver = user("receiver-id");
        ChatRoom room = new ChatRoom();
        room.setId("room-id");
        Message message = new Message();
        message.setMessageId("message-id");
        message.setClientTempId("stored-temp-id");
        message.setSender(sender);
        message.setReceiver(receiver);
        message.setChatroom(room);
        message.setStatus(MessageStatus.SEEN);

        when(messageServices.markMessagesSeen(List.of("message-id"), receiver.getUserId())).thenReturn(1);
        when(messageServices.findMessage("message-id")).thenReturn(Optional.of(message));

        MessageDTO messageDTO = MessageDTO.builder().messageId("message-id").build();
        Principal principal = receiver::getUserId;
        controller.markMessageSeen(List.of(messageDTO), principal);

        org.mockito.ArgumentCaptor<MessageAckDTO> acknowledgementCaptor =
                org.mockito.ArgumentCaptor.forClass(MessageAckDTO.class);
        verify(messagingTemplate).convertAndSendToUser(
                eq(sender.getUserId()),
                eq("/queue/message-ack"),
                acknowledgementCaptor.capture()
        );
        assertEquals("stored-temp-id", acknowledgementCaptor.getValue().getClientTempId());
    }

    private static User user(String id) {
        User user = new User();
        user.setUserId(id);
        return user;
    }
}
