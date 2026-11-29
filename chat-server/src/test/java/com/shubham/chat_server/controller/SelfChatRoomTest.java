package com.shubham.chat_server.controller;

import com.shubham.chat_server.DTO.MessageDTO;
import com.shubham.chat_server.model.ChatRoom;
import com.shubham.chat_server.model.User;
import com.shubham.chat_server.services.ChatRoomServices;
import com.shubham.chat_server.services.MessageServices;
import com.shubham.chat_server.services.UserService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.test.util.ReflectionTestUtils;

import java.security.Principal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class SelfChatRoomTest {
    private final ChatRoomServices chatRoomServices = mock(ChatRoomServices.class);
    private final UserService userService = mock(UserService.class);
    private final ChatroomController controller = new ChatroomController();
    private final User user = new User();

    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(controller, "chatRoomServices", chatRoomServices);
        ReflectionTestUtils.setField(controller, "userService", userService);
        ReflectionTestUtils.setField(controller, "messageServices", mock(MessageServices.class));
        user.setUserId("user-id");
        user.setUsername("Self");
        when(userService.findUser(user.getUserId())).thenReturn(Optional.of(user));
    }

    @Test
    void reusesExistingSelfChatRoom() {
        ChatRoom existingRoom = new ChatRoom();
        existingRoom.setId("existing-self-room");
        when(chatRoomServices.findSelfChatRoom(user.getUserId()))
                .thenReturn(Optional.of(existingRoom));

        var response = controller.createChatroom(
                selfChatRequest(),
                principal(user.getUserId())
        );

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals("existing-self-room", response.getBody());
        verify(chatRoomServices, never()).createChatRoom(any(ChatRoom.class));
    }

    @Test
    void createsSelfChatRoomWithOneParticipant() {
        when(chatRoomServices.findSelfChatRoom(user.getUserId())).thenReturn(Optional.empty());
        when(chatRoomServices.createChatRoom(any(ChatRoom.class))).thenAnswer(invocation -> {
            ChatRoom room = invocation.getArgument(0);
            room.setId("new-self-room");
            return room;
        });

        var response = controller.createChatroom(
                selfChatRequest(),
                principal(user.getUserId())
        );

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals("new-self-room", response.getBody());
        org.mockito.ArgumentCaptor<ChatRoom> roomCaptor =
                org.mockito.ArgumentCaptor.forClass(ChatRoom.class);
        verify(chatRoomServices).createChatRoom(roomCaptor.capture());
        List<User> participants = roomCaptor.getValue().getParticipants();
        assertEquals(1, participants.size());
        assertEquals(user.getUserId(), participants.get(0).getUserId());
    }

    @Test
    void rejectsPayloadSenderThatDoesNotMatchAuthenticatedUser() {
        MessageDTO payload = selfChatRequest();
        payload.setSenderId("different-user");

        assertThrows(
                AccessDeniedException.class,
                () -> controller.createChatroom(payload, principal(user.getUserId()))
        );
    }

    private MessageDTO selfChatRequest() {
        return MessageDTO.builder()
                .senderId(user.getUserId())
                .receiverId(user.getUserId())
                .content("note to self")
                .build();
    }

    private static Principal principal(String userId) {
        return () -> userId;
    }
}
