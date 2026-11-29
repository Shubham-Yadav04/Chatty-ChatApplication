package com.shubham.chat_server.controller;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;

class UserControllerTest {

    @Test
    void signupIsDisabledWithoutIssuingAuthenticationCookies() {
        var response = new UserController().createUser();

        assertEquals(HttpStatus.GONE, response.getStatusCode());
        assertFalse(response.getHeaders().containsKey(HttpHeaders.SET_COOKIE));
    }
}
