package com.shubham.chat_server.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Entity
@Getter
@Setter
@NoArgsConstructor
@Table(name = "invitations", indexes = {
        @Index(name = "uk_invitation_token", columnList = "token", unique = true)
})
public class Invitation {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(nullable = false, unique = true, length = 64)
    private String token;

    @Column(nullable = false)
    private String invitedEmail;

    @ManyToOne(optional = false)
    @JoinColumn(name = "referrer_id", nullable = false)
    private User referrer;

    @Column(nullable = false)
    private Instant expiresAt;

    private Instant acceptedAt;

    @ManyToOne
    @JoinColumn(name = "accepted_user_id")
    private User acceptedUser;

    @ManyToOne
    @JoinColumn(name = "accepted_chatroom_id")
    private ChatRoom acceptedChatRoom;
}
