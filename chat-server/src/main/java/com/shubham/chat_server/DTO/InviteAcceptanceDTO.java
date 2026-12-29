package com.shubham.chat_server.DTO;

public record InviteAcceptanceDTO(String roomId, ReferrerDTO referrer) {
    public record ReferrerDTO(String userId, String username, String profilePic) {
    }
}
