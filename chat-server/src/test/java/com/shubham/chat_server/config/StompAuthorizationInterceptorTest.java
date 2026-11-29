package com.shubham.chat_server.config;

import com.shubham.chat_server.services.ChatRoomServices;
import org.junit.jupiter.api.Test;
import org.springframework.messaging.Message;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.MessageBuilder;
import org.springframework.security.access.AccessDeniedException;

import java.security.Principal;

import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class StompAuthorizationInterceptorTest {
    private final ChatRoomServices chatRoomServices = mock(ChatRoomServices.class);
    private final StompAuthorizationInterceptor interceptor =
            new StompAuthorizationInterceptor(chatRoomServices);

    @Test
    void requiresPrincipalAtStompConnect() {
        assertThrows(
                AccessDeniedException.class,
                () -> interceptor.preSend(frame(StompCommand.CONNECT, null, null), null)
        );
    }

    @Test
    void allowsOnlyKnownApplicationSendDestinations() {
        Principal principal = principal("user-id");

        assertNotNull(interceptor.preSend(
                frame(StompCommand.SEND, "/app/private-message", principal),
                null
        ));
        assertThrows(
                AccessDeniedException.class,
                () -> interceptor.preSend(
                        frame(StompCommand.SEND, "/topic/typing-status/room-id", principal),
                        null
                )
        );
    }

    @Test
    void onlyRoomMembersCanSubscribeToTypingTopic() {
        Principal principal = principal("user-id");
        when(chatRoomServices.isParticipant("room-id", "user-id")).thenReturn(true);

        assertNotNull(interceptor.preSend(
                frame(StompCommand.SUBSCRIBE, "/topic/typing-status/room-id", principal),
                null
        ));
        verify(chatRoomServices).isParticipant("room-id", "user-id");

        when(chatRoomServices.isParticipant("private-room", "user-id")).thenReturn(false);
        assertThrows(
                AccessDeniedException.class,
                () -> interceptor.preSend(
                        frame(StompCommand.SUBSCRIBE, "/topic/typing-status/private-room", principal),
                        null
                )
        );
    }

    @Test
    void allowsUserQueueSubscriptionsForAuthenticatedPrincipal() {
        assertNotNull(interceptor.preSend(
                frame(
                        StompCommand.SUBSCRIBE,
                        "/user/queue/message",
                        principal("user-id")
                ),
                null
        ));
    }

    private static Message<byte[]> frame(
            StompCommand command,
            String destination,
            Principal principal
    ) {
        StompHeaderAccessor accessor = StompHeaderAccessor.create(command);
        accessor.setDestination(destination);
        accessor.setUser(principal);
        return MessageBuilder.createMessage(new byte[0], accessor.getMessageHeaders());
    }

    private static Principal principal(String userId) {
        return () -> userId;
    }
}
