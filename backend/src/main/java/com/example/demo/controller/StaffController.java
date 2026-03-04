package com.example.demo.controller;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import com.example.demo.entity.*;
import com.example.demo.repository.StaffRepository;

@RestController
@RequestMapping("/staff")
@CrossOrigin(origins = "http://localhost:5000")
public class StaffController {

    @Autowired
    private StaffRepository staffRepo;

    @PostMapping("/register")
    public ResponseEntity<String> register(@RequestBody Staff staff) {
        staff.setStatus(ApprovalStatus.PENDING);
        staffRepo.save(staff);
        return ResponseEntity.ok("Registration pending admin approval");
    }

    // @PostMapping("/login")
    // public ResponseEntity<String> login(@RequestBody Staff staff) {
    //     Staff s = staffRepo.findByEmail(staff.getEmail()).orElse(null);
    //     if (s == null || !s.getPassword().equals(staff.getPassword()))
    //         return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid credentials");
    //     if (s.getStatus() != ApprovalStatus.APPROVED)
    //         return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Waiting for admin approval");
    //     return ResponseEntity.ok("Login success");
    // }

    @PostMapping("/login")
public ResponseEntity<?> login(@RequestBody Staff staff) {
    Staff s = staffRepo.findByEmail(staff.getEmail()).orElse(null);

    if (s == null || !s.getPassword().equals(staff.getPassword())) {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("message", "Invalid credentials"));
    }

    if (s.getStatus() != ApprovalStatus.APPROVED) {
        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                .body(Map.of("message", "Waiting for admin approval"));
    }

    // ✅ Return structured data with name and id
    return ResponseEntity.ok(Map.of(
        "message", "Login success",
        "id", s.getId(),
        "name", s.getName(),
        "email", s.getEmail(),
        "role", "staff"
    ));
}

}
