package com.shubham.chat_server.filter;

import com.shubham.chat_server.DTO.CustomPrincipal;
import com.shubham.chat_server.services.JwtService;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;

import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.www.BasicAuthenticationFilter;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.time.Duration;

@Component
public class JwtFilter extends BasicAuthenticationFilter {
@Autowired
    private  JwtService jwtService;

//    @Autowired
    public JwtFilter(AuthenticationManager authenticationManager) {
        super(authenticationManager);
    }

    @Override
    public void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain) throws IOException, ServletException {
        Cookie[] cookies = request.getCookies();
  String access_token= null;
        String refresh_token= null;
        if(cookies!=null) {
            for (Cookie c : cookies) {
                if (c.getName().equals("access_token")) {
                    access_token = c.getValue();
                }
                if (c.getName().equals("refresh_token")) {
                    refresh_token = c.getValue();
                }
            }
        }
        if (access_token != null) {
            try {
                authenticate(jwtService.extractToken(access_token));
            } catch (JwtException | IllegalArgumentException ex) {
                SecurityContextHolder.clearContext();
                authenticateFromRefreshToken(refresh_token, response);
            }
        } else {
            authenticateFromRefreshToken(refresh_token, response);
        }
        chain.doFilter(request, response);
    }

    private void authenticateFromRefreshToken(String refreshToken, HttpServletResponse response) {
        if (refreshToken == null || refreshToken.isBlank()) {
            return;
        }
        try {
            Claims claims = jwtService.extractToken(refreshToken);
            String newAccessToken = jwtService.generateToken(
                    claims.getSubject(),
                    claims.get("userId", String.class),
                    1000 * 60 * 60
            );
            ResponseCookie accessCookie = ResponseCookie.from("access_token", newAccessToken)
                    .httpOnly(true)
                    .secure(true)
                    .sameSite("None")
                    .path("/")
                    .maxAge(Duration.ofMinutes(60))
                    .build();
            response.addHeader(HttpHeaders.SET_COOKIE, accessCookie.toString());
            authenticate(claims);
        } catch (JwtException | IllegalArgumentException ex) {
            SecurityContextHolder.clearContext();
        }
    }

    private void authenticate(Claims claims) {
        try {
            String email = claims.getSubject();
            String userId = claims.get("userId", String.class);
            if (email == null || userId == null || userId.isBlank()) {
                SecurityContextHolder.clearContext();
                return;
            }
            authenticate(userId, email);
        } catch (JwtException | IllegalArgumentException ex) {
            SecurityContextHolder.clearContext();
        }
    }

    private void authenticate(String userId, String email) {
        CustomPrincipal principal = CustomPrincipal.builder()
                .name(userId)
                .email(email)
                .build();
        UsernamePasswordAuthenticationToken authentication =
                new UsernamePasswordAuthenticationToken(principal, null, null);
        SecurityContextHolder.getContext().setAuthentication(authentication);
    }
}


