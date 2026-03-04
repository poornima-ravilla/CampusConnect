package com.example.demo.controller;

import java.util.HashMap;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import com.example.demo.entity.*;
import com.example.demo.repository.ClubRepository;

@RestController
@RequestMapping("/club")
@CrossOrigin(origins = "http://localhost:5000")
public class ClubController {

    @Autowired
    private ClubRepository clubRepo;

    @PostMapping("/register")
    public ResponseEntity<String> register(@RequestBody Club club) {
        club.setStatus(ApprovalStatus.PENDING);
        clubRepo.save(club);
        return ResponseEntity.ok("Registration pending admin approval");
    }

    // @PostMapping("/login")
    // public ResponseEntity<String> login(@RequestBody Club club) {
    //     Club c = clubRepo.findByContactEmail(club.getContactEmail()).orElse(null);
    //     if (c == null || !c.getPassword().equals(club.getPassword()))
    //         return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid credentials");
    //     if (c.getStatus() != ApprovalStatus.APPROVED)
    //         return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Waiting for admin approval");
    //     return ResponseEntity.ok("Login success");
    // }

    @PostMapping("/login")
public ResponseEntity<?> login(@RequestBody Club club) {
    // Validate input - check if contactEmail or email field is provided
    String email = club.getContactEmail();
    if (email == null || email.trim().isEmpty()) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(Map.of("message", "Email is required"));
    }
    
    if (club.getPassword() == null || club.getPassword().trim().isEmpty()) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(Map.of("message", "Password is required"));
    }

    Club c = clubRepo.findByContactEmail(email).orElse(null);

    if (c == null || !c.getPassword().equals(club.getPassword())) {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("message", "Invalid credentials"));
    }

    if (c.getStatus() != ApprovalStatus.APPROVED) {
        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                .body(Map.of("message", "Waiting for admin approval"));
    }

    // ✅ Return structured data with name and id - use HashMap to avoid null issues
    Map<String, Object> response = new HashMap<>();
    response.put("message", "Login success");
    response.put("id", c.getId());
    response.put("name", c.getClubName());
    response.put("email", c.getContactEmail());
    response.put("role", "club");
    
    return ResponseEntity.ok(response);
}

}
