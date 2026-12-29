package com.shubham.chat_server.services;

import com.shubham.chat_server.DTO.InviteAcceptanceDTO;
import com.shubham.chat_server.DTO.MessageDTO;
import com.shubham.chat_server.Enum.MessageStatus;
import com.shubham.chat_server.model.ChatRoom;
import com.shubham.chat_server.model.Invitation;
import com.shubham.chat_server.model.Message;
import com.shubham.chat_server.model.User;
import com.shubham.chat_server.repository.ChatRoomRepository;
import com.shubham.chat_server.repository.InvitationRepository;
import com.shubham.chat_server.repository.UserRepository;
import jakarta.mail.internet.AddressException;
import jakarta.mail.internet.InternetAddress;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.server.ResponseStatusException;

import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Base64;
import java.util.Date;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
public class InvitationService {
    private static final String CONNECTED_MESSAGE =
            "You're now connected and can have a great conversation!";

    private final InvitationRepository invitationRepository;
    private final UserRepository userRepository;
    private final ChatRoomRepository chatRoomRepository;
    private final JavaMailSender mailSender;
    private final MessageServices messageServices;
    private final SimpMessagingTemplate messagingTemplate;
    private final SecureRandom secureRandom = new SecureRandom();

    @Value("${Frontend_URI}")
    private String frontendUri;

    @Value("${chatty.mail.from:${MAIL_FROM:}}")
    private String fromAddress;

    @Value("${spring.mail.host:}")
    private String mailHost;

    public InvitationService(
            InvitationRepository invitationRepository,
            UserRepository userRepository,
            ChatRoomRepository chatRoomRepository,
            JavaMailSender mailSender,
            MessageServices messageServices,
            SimpMessagingTemplate messagingTemplate
    ) {
        this.invitationRepository = invitationRepository;
        this.userRepository = userRepository;
        this.chatRoomRepository = chatRoomRepository;
        this.mailSender = mailSender;
        this.messageServices = messageServices;
        this.messagingTemplate = messagingTemplate;
    }

    @Transactional
    public void sendInvite(String referrerId, String requestedEmail) {
        String email = requestedEmail == null
                ? ""
                : requestedEmail.trim().toLowerCase(Locale.ROOT);
        validateEmail(email);
        if (mailHost.isBlank() || fromAddress.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Email invitations are not configured"
            );
        }

        User referrer = userRepository.findById(referrerId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
        if (referrer.getEmail().equalsIgnoreCase(email)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "You cannot invite yourself");
        }
        if (userRepository.findByEmailIgnoreCase(email) != null) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This email already has a Chatty account");
        }

        byte[] randomToken = new byte[32];
        secureRandom.nextBytes(randomToken);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(randomToken);
try{
    Invitation invitation = new Invitation();
    invitation.setToken(token);
    invitation.setInvitedEmail(email);
    invitation.setReferrer(referrer);
    invitation.setExpiresAt(Instant.now().plus(7, ChronoUnit.DAYS));
    invitationRepository.save(invitation);

    String baseUrl = frontendUri.endsWith("/")
            ? frontendUri.substring(0, frontendUri.length() - 1)
            : frontendUri;
    SimpleMailMessage message = new SimpleMailMessage();
    message.setFrom(fromAddress);
    message.setTo(email);
    message.setSubject(referrer.getUsername() + " invited you to Chatty");
    message.setText(
            "Hey!\n\n" + referrer.getUsername() +
                    " invited you to Chatty. Let's catch up and have a great chatting experience.\n\n" +
                    "Join Chatty and connect with " + referrer.getUsername() + ":\n" +
                    baseUrl + "/invite/" + token + "\n\n" +
                    "This invitation link expires in 7 days."
    );
    mailSender.send(message);
} catch (RuntimeException e) {
    System.out.println("Error sending invitation email: " + e.getMessage());
    throw new RuntimeException(e);
}

    }

    @Transactional
    public InviteAcceptanceDTO acceptInvite(String token, String authenticatedUserId) {
        Invitation invitation = invitationRepository.findByTokenForUpdate(token)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Invitation not found"));
        User newUser = userRepository.findById(authenticatedUserId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));

        if (invitation.getAcceptedAt() != null) {
            if (!newUser.getUserId().equals(invitation.getAcceptedUser().getUserId())) {
                throw new ResponseStatusException(HttpStatus.GONE, "This invitation has already been used");
            }
            return acceptanceResponse(invitation.getAcceptedChatRoom(), invitation.getReferrer());
        }
        if (invitation.getExpiresAt().isBefore(Instant.now())) {
            throw new ResponseStatusException(HttpStatus.GONE, "This invitation has expired");
        }
        if (!newUser.getEmail().equalsIgnoreCase(invitation.getInvitedEmail())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Sign in with the email address that received this invitation"
            );
        }
        User referrer = invitation.getReferrer();
        if (newUser.getUserId().equals(referrer.getUserId())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "You cannot accept your own invitation");
        }

        ChatRoom room = chatRoomRepository.findDirectChatRoom(referrer.getUserId(), newUser.getUserId())
                .orElseGet(() -> createDirectRoom(referrer, newUser));
        Message welcomeMessage = new Message();
        welcomeMessage.setClientTempId("invite-" + invitation.getToken());
        welcomeMessage.setSender(newUser);
        welcomeMessage.setReceiver(referrer);
        welcomeMessage.setMessage(CONNECTED_MESSAGE);
        welcomeMessage.setDate(new Date());
        welcomeMessage.setChatroom(room);
        welcomeMessage.setStatus(MessageStatus.SENT);
        Message savedMessage = messageServices.saveMessage(welcomeMessage);

        room.setLastMessage(savedMessage);
        chatRoomRepository.save(room);
        MessageDTO messageDTO = MessageDTO.builder()
                .messageId(savedMessage.getMessageId())
                .clientTempId(savedMessage.getClientTempId())
                .senderId(newUser.getUserId())
                .senderName(newUser.getUsername())
                .receiverId(referrer.getUserId())
                .receiverName(referrer.getUsername())
                .content(savedMessage.getMessage())
                .roomId(room.getId())
                .status(savedMessage.getStatus())
                .date(savedMessage.getDate())
                .build();
        invitation.setAcceptedUser(newUser);
        invitation.setAcceptedChatRoom(room);
        invitation.setAcceptedAt(Instant.now());
        invitationRepository.save(invitation);
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCommit() {
                messagingTemplate.convertAndSendToUser(
                        referrer.getUserId(),
                        "/queue/message",
                        messageDTO
                );
            }
        });

        return acceptanceResponse(room, referrer);
    }

    private ChatRoom createDirectRoom(User referrer, User newUser) {
        ChatRoom room = new ChatRoom();
        room.setRoomId("invite-" + UUID.randomUUID());
        room.setIsGroupChat(false);
        room.setParticipants(new ArrayList<>(List.of(referrer, newUser)));
        return chatRoomRepository.save(room);
    }

    private InviteAcceptanceDTO acceptanceResponse(ChatRoom room, User referrer) {
        return new InviteAcceptanceDTO(
                room.getId(),
                new InviteAcceptanceDTO.ReferrerDTO(
                        referrer.getUserId(),
                        referrer.getUsername(),
                        referrer.getProfilePic()
                )
        );
    }

    private void validateEmail(String email) {
        if (email.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "An email address is required");
        }
        try {
            InternetAddress address = new InternetAddress(email);
            address.validate();
        } catch (AddressException exception) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Enter a valid email address");
        }
    }
}
