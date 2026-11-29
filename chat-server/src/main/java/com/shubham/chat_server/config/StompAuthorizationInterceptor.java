package com.shubham.chat_server.config;

import com.shubham.chat_server.services.ChatRoomServices;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Component;

import java.security.Principal;
import java.util.Set;

@Component
public class StompAuthorizationInterceptor implements ChannelInterceptor {
    private static final Set<String> ALLOWED_SEND_DESTINATIONS = Set.of(
            "/app/private-message",
            "/app/ack-message-delivery",
            "/app/ack-message-seen",
            "/app/typing-status"
    );
    private static final Set<String> ALLOWED_USER_SUBSCRIPTIONS = Set.of(
            "/user/queue/message",
            "/user/queue/message-ack"
    );
    private static final String TYPING_TOPIC_PREFIX = "/topic/typing-status/";

    private final ChatRoomServices chatRoomServices;

    public StompAuthorizationInterceptor(ChatRoomServices chatRoomServices) {
        this.chatRoomServices = chatRoomServices;
    }

    @Override
    public Message<?> preSend(Message<?> message, MessageChannel channel) {
        StompHeaderAccessor accessor =
                MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);
        if (accessor == null || accessor.getCommand() == null) {
            throw new AccessDeniedException("Unsupported STOMP frame");
        }

        StompCommand command = accessor.getCommand();
        Principal principal = accessor.getUser();
        if (command == StompCommand.CONNECT) {
            requirePrincipal(principal);
            return message;
        }
        if (command == StompCommand.SEND) {
            requirePrincipal(principal);
            String destination = accessor.getDestination();
            if (!ALLOWED_SEND_DESTINATIONS.contains(destination)) {
                throw new AccessDeniedException("STOMP send destination is not allowed");
            }
            return message;
        }
        if (command == StompCommand.SUBSCRIBE) {
            requirePrincipal(principal);
            authorizeSubscription(accessor.getDestination(), principal);
            return message;
        }
        if (command == StompCommand.UNSUBSCRIBE || command == StompCommand.DISCONNECT) {
            requirePrincipal(principal);
            return message;
        }
        throw new AccessDeniedException("STOMP command is not allowed");
    }

    private void authorizeSubscription(String destination, Principal principal) {
        if (ALLOWED_USER_SUBSCRIPTIONS.contains(destination)) {
            return;
        }
        if (destination != null && destination.startsWith(TYPING_TOPIC_PREFIX)) {
            String roomId = destination.substring(TYPING_TOPIC_PREFIX.length());
            if (!roomId.isBlank() && chatRoomServices.isParticipant(roomId, principal.getName())) {
                return;
            }
        }
        throw new AccessDeniedException("STOMP subscription is not allowed");
    }

    private void requirePrincipal(Principal principal) {
        if (principal == null || principal.getName() == null || principal.getName().isBlank()) {
            throw new AccessDeniedException("An authenticated WebSocket connection is required");
        }
    }
}
