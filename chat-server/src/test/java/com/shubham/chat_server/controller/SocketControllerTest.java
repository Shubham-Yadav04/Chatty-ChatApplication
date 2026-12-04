package com.shubham.chat_server.controller;

import com.shubham.chat_server.DTO.MessageAckDTO;
import com.shubham.chat_server.DTO.MessageDTO;
import com.shubham.chat_server.Enum.MessageStatus;
import com.shubham.chat_server.model.ChatRoom;
import com.shubham.chat_server.model.Message;
import com.shubham.chat_server.model.TypingStatus;
import com.shubham.chat_server.model.User;
import com.shubham.chat_server.services.ChatRoomServices;
import com.shubham.chat_server.services.MessageServices;
import com.shubham.chat_server.services.UserService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.access.AccessDeniedException;

import java.security.Principal;
import org.mockito.ArgumentCaptor;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class SocketControllerTest {
    private final UserService userService = mock(UserService.class);
    private final SimpMessagingTemplate messagingTemplate = mock(SimpMessagingTemplate.class);
    private final ChatRoomServices chatRoomServices = mock(ChatRoomServices.class);
    private final MessageServices messageServices = mock(MessageServices.class);
    private final SocketController controller = new SocketController(
            userService,
            messagingTemplate,
            chatRoomServices,
            messageServices
    );

    private User sender;
    private User receiver;
    private ChatRoom room;

    @BeforeEach
    void setUp() {
        sender = user("authenticated-user", "Authenticated");
        receiver = user("receiver-user", "Receiver");
        room = new ChatRoom();
        room.setId("room-id");
        room.setRoomId("public-room-id");

        when(userService.findUser(sender.getUserId())).thenReturn(java.util.Optional.of(sender));
        when(userService.findUser(receiver.getUserId())).thenReturn(java.util.Optional.of(receiver));
        when(chatRoomServices.getChatroom(room.getId())).thenReturn(room);
    }

    @Test
    void sendMessageUsesAuthenticatedPrincipalInsteadOfPayloadSender() {
        when(chatRoomServices.isParticipant(room.getId(), sender.getUserId())).thenReturn(true);
        when(chatRoomServices.isParticipant(room.getId(), receiver.getUserId())).thenReturn(true);
        when(messageServices.saveMessage(any(Message.class))).thenAnswer(invocation -> {
            Message message = invocation.getArgument(0);
            message.setMessageId("saved-message");
            return message;
        });

        MessageDTO payload = MessageDTO.builder()
                .senderId("attacker-controlled-id")
                .receiverId(receiver.getUserId())
                .roomId(room.getId())
                .content("hello")
                .clientTempId("temp-id")
                .build();

        controller.sendMessage(payload, principal(sender.getUserId()));

        verify(messageServices).saveMessage(any(Message.class));
        ArgumentCaptor<MessageDTO> sentMessageCaptor = ArgumentCaptor.forClass(MessageDTO.class);
        verify(messagingTemplate).convertAndSendToUser(
                eq(receiver.getUserId()),
                eq("/queue/message"),
                sentMessageCaptor.capture()
        );
        assertEquals(sender.getUserId(), sentMessageCaptor.getValue().getSenderId());
        assertEquals("saved-message", sentMessageCaptor.getValue().getMessageId());
        assertEquals("temp-id", sentMessageCaptor.getValue().getClientTempId());
        assertEquals(room.getId(), sentMessageCaptor.getValue().getRoomId());
    }

    @Test
    void rejectsMessageFromNonParticipantWithoutSavingIt() {
        when(chatRoomServices.isParticipant(room.getId(), sender.getUserId())).thenReturn(false);
        MessageDTO payload = MessageDTO.builder()
                .receiverId(receiver.getUserId())
                .roomId(room.getId())
                .content("hello")
                .clientTempId("temp-id")
                .build();

        assertThrows(
                AccessDeniedException.class,
                () -> controller.sendMessage(payload, principal(sender.getUserId()))
        );
        verify(messageServices, never()).saveMessage(any(Message.class));
    }

    @Test
    void selfMessageIsSavedAndDeliveredToTheSameAuthenticatedUser() {
        when(userService.findUser(sender.getUserId())).thenReturn(java.util.Optional.of(sender));
        when(chatRoomServices.isParticipant(room.getId(), sender.getUserId())).thenReturn(true);
        when(messageServices.saveMessage(any(Message.class))).thenAnswer(invocation -> {
            Message message = invocation.getArgument(0);
            message.setMessageId("self-message");
            return message;
        });
        MessageDTO payload = MessageDTO.builder()
                .senderId(sender.getUserId())
                .receiverId(sender.getUserId())
                .roomId(room.getId())
                .content("note to self")
                .clientTempId("self-temp-id")
                .build();

        controller.sendMessage(payload, principal(sender.getUserId()));

        verify(messageServices).saveMessage(any(Message.class));
        verify(messagingTemplate).convertAndSendToUser(
                eq(sender.getUserId()),
                eq("/queue/message"),
                any(MessageDTO.class)
        );
    }

    @Test
    void deliveryAcknowledgementUsesStoredSenderAndAuthenticatedReceiver() {
        Message message = savedMessage();
        when(messageServices.findMessage("saved-message")).thenReturn(java.util.Optional.of(message));
        when(messageServices.markMessageDelivery("saved-message", receiver.getUserId())).thenReturn(true);
        MessageAckDTO payload = MessageAckDTO.builder()
                .messageId("saved-message")
                .senderId("attacker-controlled-id")
                .clientTempId("untrusted-temp-id")
                .build();

        controller.messageDelivered(payload, principal(receiver.getUserId()));

        verify(messageServices).markMessageDelivery("saved-message", receiver.getUserId());
        ArgumentCaptor<MessageAckDTO> acknowledgementCaptor =
                ArgumentCaptor.forClass(MessageAckDTO.class);
        verify(messagingTemplate).convertAndSendToUser(
                eq(sender.getUserId()),
                eq("/queue/message-ack"),
                acknowledgementCaptor.capture()
        );
        assertEquals(sender.getUserId(), acknowledgementCaptor.getValue().getSenderId());
        assertEquals("stored-temp-id", acknowledgementCaptor.getValue().getClientTempId());
    }

    @Test
    void rejectsAcknowledgementFromSomeoneOtherThanTheReceiver() {
        when(messageServices.findMessage("saved-message"))
                .thenReturn(java.util.Optional.of(savedMessage()));
        MessageAckDTO payload = MessageAckDTO.builder()
                .messageId("saved-message")
                .build();

        assertThrows(
                AccessDeniedException.class,
                () -> controller.messageSeen(payload, principal(sender.getUserId()))
        );
        verify(messageServices, never()).markMessageSeen(any(), any());
        verify(messagingTemplate, never()).convertAndSendToUser(
                any(String.class),
                any(String.class),
                any()
        );
    }

    @Test
    void typingNameComesFromAuthenticatedUserAndRequiresRoomMembership() {
        when(chatRoomServices.isParticipant(room.getId(), sender.getUserId())).thenReturn(true);
        TypingStatus payload = new TypingStatus("spoofed-name", room.getId(), true);

        controller.typingStatus(payload, principal(sender.getUserId()));

        ArgumentCaptor<TypingStatus> typingCaptor = ArgumentCaptor.forClass(TypingStatus.class);
        verify(messagingTemplate).convertAndSend(
                eq("/topic/typing-status/" + room.getId()),
                typingCaptor.capture()
        );
        assertEquals(sender.getUsername(), typingCaptor.getValue().getTyperName());
    }

    private Message savedMessage() {
        Message message = new Message();
        message.setMessageId("saved-message");
        message.setClientTempId("stored-temp-id");
        message.setSender(sender);
        message.setReceiver(receiver);
        message.setChatroom(room);
        message.setStatus(MessageStatus.SENT);
        return message;
    }

    private static User user(String id, String username) {
        User user = new User();
        user.setUserId(id);
        user.setUsername(username);
        return user;
    }

    private static Principal principal(String userId) {
        return () -> userId;
    }
}
