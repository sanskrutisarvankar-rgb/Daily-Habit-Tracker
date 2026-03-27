package com.habittracker.controller;

import com.habittracker.dto.AuthRequest;
import com.habittracker.dto.AuthResponse;
import com.habittracker.model.User;
import com.habittracker.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UserRepository userRepository;

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody AuthRequest request) {
        if (userRepository.findByUsername(request.getUsername()).isPresent() ||
            userRepository.findByEmail(request.getEmail()).isPresent()) {
            return ResponseEntity.badRequest().body("Username or Email already exists!");
        }

        User user = new User();
        user.setUsername(request.getUsername());
        user.setEmail(request.getEmail());
        user.setPassword(request.getPassword()); // Should be hashed in prod!
        
        User saved = userRepository.save(user);
        return ResponseEntity.ok(new AuthResponse(saved.getId(), saved.getUsername(), "fake-jwt-token"));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody AuthRequest request) {
        // Authenticate by username or email
        Optional<User> userOpt = userRepository.findByUsername(request.getUsername());
        if (userOpt.isEmpty() && request.getEmail() != null) {
             userOpt = userRepository.findByEmail(request.getEmail());
        } else if (userOpt.isEmpty() && request.getUsername() != null && request.getUsername().contains("@")) {
            userOpt = userRepository.findByEmail(request.getUsername()); // If they used email in username field
        }

        if (userOpt.isPresent()) {
            User user = userOpt.get();
            if (user.getPassword().equals(request.getPassword())) {
                return ResponseEntity.ok(new AuthResponse(user.getId(), user.getUsername(), "fake-jwt-token"));
            }
        }
        return ResponseEntity.status(401).body("Invalid credentials");
    }
}
