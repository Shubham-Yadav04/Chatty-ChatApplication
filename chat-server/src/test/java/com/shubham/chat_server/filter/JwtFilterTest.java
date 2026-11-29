package com.shubham.chat_server.filter;

import com.shubham.chat_server.DTO.CustomPrincipal;
import com.shubham.chat_server.services.JwtService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.util.ReflectionTestUtils;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.mock;

class JwtFilterTest {

    @AfterEach
    void clearSecurityContext() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void validJwtCookieCreatesStatelessAuthenticatedPrincipal() throws Exception {
        JwtService jwtService = new JwtService();
        JwtFilter filter = new JwtFilter(mock(AuthenticationManager.class));
        ReflectionTestUtils.setField(filter, "jwtService", jwtService);

        String token = jwtService.generateToken("user@example.test", "user-id", 60_000);
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.setCookies(new Cookie("access_token", token));
        MockHttpServletResponse response = new MockHttpServletResponse();
        FilterChain chain = (servletRequest, servletResponse) -> { };

        filter.doFilterInternal(request, response, chain);

        var authentication = SecurityContextHolder.getContext().getAuthentication();
        assertNotNull(authentication);
        assertEquals("user-id", ((CustomPrincipal) authentication.getPrincipal()).getName());
    }

    @Test
    void invalidJwtCookieDoesNotCreateAnAuthenticatedPrincipal() throws Exception {
        JwtFilter filter = new JwtFilter(mock(AuthenticationManager.class));
        ReflectionTestUtils.setField(filter, "jwtService", new JwtService());
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.setCookies(new Cookie("access_token", "invalid-token"));
        MockHttpServletResponse response = new MockHttpServletResponse();
        FilterChain chain = (servletRequest, servletResponse) -> { };

        filter.doFilterInternal(request, response, chain);

        assertNull(SecurityContextHolder.getContext().getAuthentication());
    }

    @Test
    void validRefreshCookieCanAuthenticateAndRenewsAccessCookie() throws Exception {
        JwtService jwtService = new JwtService();
        JwtFilter filter = new JwtFilter(mock(AuthenticationManager.class));
        ReflectionTestUtils.setField(filter, "jwtService", jwtService);

        String refreshToken = jwtService.generateToken("user@example.test", "user-id", 600_000);
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.setCookies(
                new Cookie("access_token", "expired-or-invalid"),
                new Cookie("refresh_token", refreshToken)
        );
        MockHttpServletResponse response = new MockHttpServletResponse();
        FilterChain chain = (servletRequest, servletResponse) -> { };

        filter.doFilterInternal(request, response, chain);

        var authentication = SecurityContextHolder.getContext().getAuthentication();
        assertNotNull(authentication);
        assertEquals("user-id", ((CustomPrincipal) authentication.getPrincipal()).getName());
        assertTrue(response.getHeaders("Set-Cookie").stream()
                .anyMatch(cookie -> cookie.startsWith("access_token=")));
    }
}
