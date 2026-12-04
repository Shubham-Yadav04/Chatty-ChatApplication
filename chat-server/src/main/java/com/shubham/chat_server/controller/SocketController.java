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
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Controller;

import java.security.Principal;
import java.util.Date;

@Controller
public class SocketController {
    private final UserService userService;
    private final SimpMessagingTemplate messagingTemplate;
    private final ChatRoomServices chatRoomServices;
    private final MessageServices messageServices;

    public SocketController(
            UserService userService,
            SimpMessagingTemplate messagingTemplate,
            ChatRoomServices chatRoomServices,
            MessageServices messageServices
    ) {
        this.userService = userService;
        this.messagingTemplate = messagingTemplate;
        this.chatRoomServices = chatRoomServices;
        this.messageServices = messageServices;
    }

    @MessageMapping("/private-message")
    public void sendMessage(@Payload MessageDTO messageDTO, Principal principal) {
        User sender = authenticatedUser(principal);
        if (messageDTO == null || isBlank(messageDTO.getRoomId()) ||
                isBlank(messageDTO.getReceiverId()) || isBlank(messageDTO.getContent())) {
            throw new IllegalArgumentException("A room, receiver, and message content are required");
        }
        if (isBlank(messageDTO.getClientTempId())) {
            throw new IllegalArgumentException("A client temporary ID is required");
        }
        ChatRoom chatRoom = requireRoomParticipant(messageDTO.getRoomId(), sender.getUserId());
        User receiver = requireUser(messageDTO.getReceiverId());
        requireRoomParticipant(chatRoom.getId(), receiver.getUserId());
        Message message = new Message();
        message.setClientTempId(messageDTO.getClientTempId());
        message.setMessage(messageDTO.getContent());
        message.setReceiver(receiver);
        message.setSender(sender);
        message.setChatroom(chatRoom);
        message.setStatus(MessageStatus.SENT); // set message status as sent
        message.setDate(new Date());
// saved message  in the database and then update the chatroom's last message
        Message savedMessage = messageServices.saveMessage(message);
        chatRoom.setLastMessage(savedMessage); // updating the last message in the chatroom
        chatRoomServices.saveChatroom(chatRoom);
        messagingTemplate.convertAndSendToUser(
                receiver.getUserId(),
                "/queue/message",
                convertMessageToDTO(savedMessage)
        );
    }
    // convert Message entity to MessageDTO
    public MessageDTO convertMessageToDTO(Message message){
        return MessageDTO.builder()
                .messageId(message.getMessageId())
                .clientTempId(message.getClientTempId())
        .senderId(message.getSender().getUserId())
        .senderName(message.getSender().getUsername())
        .receiverId(message.getReceiver().getUserId())
        .receiverName(message.getReceiver().getUsername())
        .content(message.getMessage())
        .roomId(message.getChatroom().getId())
        .status(message.getStatus())
        .date(message.getDate()).build();
    }

    @MessageMapping("/ack-message-delivery")
    public void messageDelivered(@Payload MessageAckDTO acknowledgement, Principal principal) {
        User receiver = authenticatedUser(principal);
        Message message = requireMessage(acknowledgement);
        requireReceiver(message, receiver);

        if (!messageServices.markMessageDelivery(message.getMessageId(), receiver.getUserId())) {
            throw new AccessDeniedException("Only the message receiver can acknowledge delivery");
        }
        sendAcknowledgement(message, MessageStatus.DELIVERED);
    }

    @MessageMapping("/ack-message-seen")
    public void messageSeen(@Payload MessageAckDTO acknowledgement, Principal principal) {
        User receiver = authenticatedUser(principal);
        Message message = requireMessage(acknowledgement);
        requireReceiver(message, receiver);

        if (!messageServices.markMessageSeen(message.getMessageId(), receiver.getUserId())) {
            throw new AccessDeniedException("Only the message receiver can acknowledge a message as seen");
        }
        sendAcknowledgement(message, MessageStatus.SEEN);
    }

    @MessageMapping("/typing-status")
    public void typingStatus(@Payload TypingStatus typingStatus, Principal principal) {
        User typer = authenticatedUser(principal);
        if (typingStatus == null || isBlank(typingStatus.getChatroomId())) {
            throw new IllegalArgumentException("A chatroom is required");
        }

        ChatRoom room = requireRoomParticipant(typingStatus.getChatroomId(), typer.getUserId());
        TypingStatus trustedStatus = new TypingStatus(
                typer.getUsername(),
                room.getId(),
                typingStatus.isTyping()
        );
        messagingTemplate.convertAndSend(
                "/topic/typing-status/" + room.getId(),
                trustedStatus
        );
    }

    private User authenticatedUser(Principal principal) {
        if (principal == null || isBlank(principal.getName())) {
            throw new AccessDeniedException("An authenticated WebSocket connection is required");
        }
        return requireUser(principal.getName());
    }

    private User requireUser(String userId) {
        if (isBlank(userId)) {
            throw new AccessDeniedException("A valid user is required");
        }
        return userService.findUser(userId)
                .orElseThrow(() -> new AccessDeniedException("A valid user is required"));
    }

    private ChatRoom requireRoomParticipant(String roomId, String userId) {
        ChatRoom room = chatRoomServices.getChatroom(roomId);
        if (room == null || !chatRoomServices.isParticipant(roomId, userId)) {
            throw new AccessDeniedException("The user is not a participant in this chatroom");
        }
        return room;
    }

    private Message requireMessage(MessageAckDTO acknowledgement) {
        if (acknowledgement == null || isBlank(acknowledgement.getMessageId())) {
            throw new IllegalArgumentException("A message ID is required");
        }
        return messageServices.findMessage(acknowledgement.getMessageId())
                .orElseThrow(() -> new AccessDeniedException("The message does not exist"));
    }

    private void requireReceiver(Message message, User receiver) {
        if (message.getReceiver() == null ||
                !receiver.getUserId().equals(message.getReceiver().getUserId())) {
            throw new AccessDeniedException("Only the message receiver can acknowledge it");
        }
    }

    private void sendAcknowledgement(
            Message message,
            MessageStatus status
    ) {
        String senderId = message.getSender().getUserId();
        MessageAckDTO trustedAcknowledgement = MessageAckDTO.builder()
                .clientTempId(message.getClientTempId())
                .messageId(message.getMessageId())
                .senderId(senderId)
                .roomId(message.getChatroom().getId())
                .status(status)
                .build();
        messagingTemplate.convertAndSendToUser(
                senderId,
                "/queue/message-ack",
                trustedAcknowledgement
        );
    }

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }
}
