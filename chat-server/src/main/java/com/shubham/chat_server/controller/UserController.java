package com.shubham.chat_server.controller;

import com.shubham.chat_server.model.User;
import com.shubham.chat_server.services.UserService;
import com.shubham.chat_server.services.JwtService;
import com.shubham.chat_server.services.InvitationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.security.Principal;

@RestController
public class UserController {
    @Autowired
    UserService userService;
    @Autowired
    JwtService jwtService;
    @Autowired
    InvitationService invitationService;

    @PostMapping("/user/invite")
    public ResponseEntity<?> sendInvite(@RequestBody Map<String, String> request,@AuthenticationPrincipal Principal principal) {

        if (principal == null || principal.getName() == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        System.out.println(principal.toString() + "  " + principal.getName());
        System.out.println(request.toString());
        invitationService.sendInvite(principal.getName(), request.get("email"));
        return ResponseEntity.accepted().body(Map.of("message", "Invitation email sent"));
    }
    @GetMapping("/health-check")
    public String healthCheck(){
        return "Success controllers active";
    }
    @GetMapping("/authenticated/user")
    public User getAuthenticatedUser(@CookieValue("access_token") String token){
        try {
            String email= jwtService.extractToken(token).getSubject();
            User user = userService.getUserByEmail(email);
            return user;
        }
        catch(Exception e){
            throw new RuntimeException(e.getMessage());
        }
    }
    @PostMapping("/auth/signup")
    public ResponseEntity<?> createUser(){
        return ResponseEntity.status(HttpStatus.GONE)
                .body(Map.of("error", "Password signup is disabled. Sign in with Google OAuth."));
    }

    @GetMapping("/user/{username}")
    public ResponseEntity<?> getUserByUsername(@PathVariable String username){
       List<User> user= userService.getUserByUsername(username);
        if(user!=null){
            return new ResponseEntity<>(user, HttpStatus.OK);
        }
        return new ResponseEntity<>("user not found", HttpStatus.NOT_FOUND);
    }
    @GetMapping("/user/search/email/{email}")
    public ResponseEntity<?> getUserByEmail(@PathVariable String email){
        List<User> users= userService.getQuerySearch(email);
        if(users!=null){
            return new ResponseEntity<>(users, HttpStatus.OK);
        }
        return new ResponseEntity<>("user not found", HttpStatus.NOT_FOUND);
    }
    @PostMapping("/messageDTO/{username}")
    public ResponseEntity<?> receiveMessage(){
        return ResponseEntity.status(HttpStatus.GONE)
                .body(Map.of("error", "Use the authenticated WebSocket messaging flow."));
    }
    @GetMapping("/user/randomusers")
    public ResponseEntity<?> getRandomUser(@CookieValue("access_token") String accessToken){
        String email= jwtService.extractToken(accessToken).getSubject();
        List<User> result=  userService.getRandomUser( email);
        if(result!=null){
            return new ResponseEntity<>(result,HttpStatus.OK);
        }
        return  new ResponseEntity<>("ERROR",HttpStatusCode.valueOf(500));
    }
    @PostMapping("/user/change-profile")
    public ResponseEntity<?> uploadProfilePic(
            @RequestParam("userId") String userId,
            @RequestParam("newUrl") String  newUrl) {

        System.out.println("new Url " +newUrl);
        try {
            String url = userService.updateProfilePicture(userId, newUrl);

            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "profilePicUrl", url
            ));

        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of(
                    "success", false,
                    "message", e.getMessage()
            ));
        }
    }

    @PutMapping("/user/change-name")
    public ResponseEntity<?> updateName(
            @RequestParam("userId") String userId,
            @RequestParam("newName") String newName ) {

        try {
          String str= userService.updateUsername(userId,newName);
          return new ResponseEntity<>(str,HttpStatus.OK);
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of(
                    "success", false,
                    "message", e.getMessage()
            ));
        }
    }
    @PutMapping("/user/change-bio")
    public ResponseEntity<?> updateBio(
            @RequestParam("userId") String userId,
            @RequestParam("newBio") String newBio ) {

        try {
          String str = userService.updateBio(userId,newBio);
            return new ResponseEntity<>(str,HttpStatus.OK);
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of(
                    "success", false,
                    "message", e.getMessage()
            ));
        }
    }
}
