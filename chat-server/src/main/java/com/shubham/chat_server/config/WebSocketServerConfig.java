package com.shubham.chat_server.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;
import org.springframework.messaging.simp.config.ChannelRegistration;
import org.springframework.beans.factory.annotation.Value;

import java.net.URI;
//
@Configuration
@EnableWebSocketMessageBroker
public class WebSocketServerConfig implements WebSocketMessageBrokerConfigurer{
    private final StompAuthorizationInterceptor authorizationInterceptor;

    public WebSocketServerConfig(StompAuthorizationInterceptor authorizationInterceptor) {
        this.authorizationInterceptor = authorizationInterceptor;
    }

    @Value("${Frontend_URI}")
    private String frontendUri;

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        URI frontend = URI.create(frontendUri);
        String allowedOrigin = frontend.getScheme() + "://" + frontend.getRawAuthority();
        registry.addEndpoint("/ws").setAllowedOrigins(allowedOrigin).withSockJS();
    }

    @Override
    public void configureMessageBroker(MessageBrokerRegistry registry) {
       registry.enableSimpleBroker("/topic","/queue");
         registry.setApplicationDestinationPrefixes("/app"); // client will send the message to this  and the action on this route will be handled by the server in the controller
         registry.setUserDestinationPrefix("/user"); // user specific route for a specific user based on the user id or the username
    }

    @Override
    public void configureClientInboundChannel(ChannelRegistration registration) {
         registration.interceptors(authorizationInterceptor);
    }
}
