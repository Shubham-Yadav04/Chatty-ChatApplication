package com.shubham.chat_server.controller;

import com.shubham.chat_server.DTO.ChatRoomDTO;
import com.shubham.chat_server.DTO.InviteAcceptanceDTO;
import com.shubham.chat_server.DTO.MessageAckDTO;
import com.shubham.chat_server.DTO.MessageDTO;
import com.shubham.chat_server.Enum.MessageStatus;
import com.shubham.chat_server.model.*;
import com.shubham.chat_server.services.ChatRoomServices;
import com.shubham.chat_server.services.MessageServices;
import com.shubham.chat_server.services.UserService;
import com.shubham.chat_server.services.InvitationService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.server.ResponseStatusException;

import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.ArrayList;
import java.util.List;

@RestController
public class ChatroomController {
    @Autowired
    ChatRoomServices chatRoomServices;
    @Autowired
    UserService userService;
    @Autowired
    MessageServices messageServices;
    @Autowired
    SimpMessagingTemplate messagingTemplate;
    @Autowired
    InvitationService invitationService;

    @PostMapping("/invites/{token}/accept")
    public ResponseEntity<InviteAcceptanceDTO> acceptInvite(
            @PathVariable String token,
            Principal principal
    ) {
        return ResponseEntity.ok(invitationService.acceptInvite(token, authenticatedUserId(principal)));
    }

    // used to get all the chatroom for the specific userId
    @GetMapping("/chatroom/user/{userId}")
    public ResponseEntity<List<ChatRoomDTO>> getUserChatRooms(
            @PathVariable String userId,
            Principal principal
    ){
        if (!authenticatedUserId(principal).equals(userId)) {
            throw new AccessDeniedException("Users can only list their own chatrooms");
        }
        if (userService.findUser(userId).isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found");
        }
        return ResponseEntity.ok(chatRoomServices.getUserChatRooms(userId));
    }

    @GetMapping("/chatroom/messages/{id}")
    public ResponseEntity<List<MessageDTO>> getChatroomMessages(
            @PathVariable("id") String roomId,
            Principal principal
    ){
        requireRoomParticipant(roomId, principal);
        return ResponseEntity.ok(chatRoomServices.getAllChatRoomMessages(roomId));
    }

    @GetMapping("/chatroom/participants/{id}")
    public ResponseEntity<List<ChatRoomDTO.UserSummaryDTO>> getChatroomParticipants(
            @PathVariable("id") String roomId,
            Principal principal
    ){
        requireRoomParticipant(roomId, principal);
        List<ChatRoomDTO.UserSummaryDTO> participants = chatRoomServices.getChatRoomParticipants(roomId)
                .stream()
                .map(ChatRoomDTO.UserSummaryDTO::new)
                .toList();
        return ResponseEntity.ok(participants);
    }

    @GetMapping("/chatroom/{id}")
    public ResponseEntity<ChatRoomDTO> getChatroom(
            @PathVariable("id") String roomId,
            Principal principal
    ){
        ChatRoom room = requireRoomParticipant(roomId, principal);
        List<ChatRoomDTO.UserSummaryDTO> participants = room.getParticipants().stream()
                .map(ChatRoomDTO.UserSummaryDTO::new)
                .toList();
        String lastMessage = room.getLastMessage() == null
                ? null
                : room.getLastMessage().getMessage();
        ChatRoomDTO result = new ChatRoomDTO(
                room.getId(),
                room.getIsGroupChat(),
                room.getCreatedAt(),
                participants,
                lastMessage,
                0L
        );
        return ResponseEntity.ok(result);
    }
    @PostMapping("/create.room")

    // just need to create the room abd use the message to get the sender and receiver detail the message will be saved wgeb u will send the message in the topic
    public ResponseEntity<?> createChatroom(@RequestBody MessageDTO messageDTO, Principal principal){
        if (messageDTO == null || messageDTO.getReceiverId() == null ||
                messageDTO.getReceiverId().isBlank()) {
            return new ResponseEntity<>("A receiver is required", HttpStatus.BAD_REQUEST);
        }
        String receiverId = messageDTO.getReceiverId();
        String senderId = authenticatedUserId(principal);
        if (messageDTO.getSenderId() != null &&
                !messageDTO.getSenderId().equals(senderId)) {
            throw new AccessDeniedException("Sender does not match the authenticated user");
        }
        // find the user with respective usernames
        ChatRoom chatRoom= new ChatRoom();
        chatRoom.setRoomId("20"+senderId+"30"+receiverId);
        List<User> participants= new ArrayList<User>();

        User sender = userService.findUser(senderId)
                .orElseThrow(() -> new AccessDeniedException("Authenticated user no longer exists"));
        User receiver = userService.findUser(receiverId).orElse(null);
        if (receiver != null) {
            if (senderId.equals(receiverId)) {
                ChatRoom selfChatRoom = chatRoomServices.findSelfChatRoom(senderId)
                        .orElse(null);
                if (selfChatRoom != null) {
                    return ResponseEntity.ok(selfChatRoom.getId());
                }
                participants.add(sender);
            } else {
                participants.add(sender);
                participants.add(receiver);
            }
            chatRoom.setParticipants(participants);
            try{
                ChatRoom savedChatroom = chatRoomServices.createChatRoom(chatRoom);
                if (savedChatroom != null) {
                    return new ResponseEntity<>(savedChatroom.getId(), HttpStatus.OK);
                }
            }
            catch (RuntimeException e){
                return new ResponseEntity<>("Error occurred while creating the chatroom", HttpStatus.INTERNAL_SERVER_ERROR);
            }
        }
        return new ResponseEntity<>("BAD_REQUEST",HttpStatus.BAD_REQUEST);
    }
    @PostMapping("/mark-message-seen")
    public void markMessageSeen(@RequestBody List<MessageDTO> messageDTOS, Principal principal){
        String userId = authenticatedUserId(principal);
        if (messageDTOS == null || messageDTOS.isEmpty()) {
            throw new IllegalArgumentException("At least one message is required");
        }

        List<String> messageIds = messageDTOS.stream()
                .map(MessageDTO::getMessageId)
                .filter(id -> id != null && !id.isBlank())
                .distinct()
                .toList();
        if (messageIds.isEmpty()) {
            throw new IllegalArgumentException("Message IDs are required");
        }

        int updatedCount = messageServices.markMessagesSeen(messageIds, userId);
        if (updatedCount != messageIds.size()) {
            throw new AccessDeniedException("Only received messages can be marked as seen");
        }

        for (String messageId : messageIds) {
            Message message = messageServices.findMessage(messageId)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Message not found"));
            if (message.getReceiver() == null ||
                    !userId.equals(message.getReceiver().getUserId())) {
                throw new AccessDeniedException("Only received messages can be marked as seen");
            }
            MessageAckDTO acknowledgement = MessageAckDTO.builder()
                    .clientTempId(message.getClientTempId())
                    .messageId(message.getMessageId())
                    .senderId(message.getSender().getUserId())
                    .roomId(message.getChatroom().getId())
                    .status(MessageStatus.SEEN)
                    .build();
            messagingTemplate.convertAndSendToUser(
                    message.getSender().getUserId(),
                    "/queue/message-ack",
                    acknowledgement
            );
        }
    }

    private ChatRoom requireRoomParticipant(String roomId, Principal principal) {
        String userId = authenticatedUserId(principal);
        ChatRoom room = chatRoomServices.getChatroom(roomId);
        if (room == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Chatroom not found");
        }
        if (!chatRoomServices.isParticipant(roomId, userId)) {
            throw new AccessDeniedException("User is not a participant in this chatroom");
        }
        return room;
    }

    private String authenticatedUserId(Principal principal) {
        if (principal == null || principal.getName() == null || principal.getName().isBlank()) {
            throw new AccessDeniedException("An authenticated user is required");
        }
        return principal.getName();
    }
}
