package com.example.demo.controller;


import com.example.demo.dto.*;
import com.example.demo.entity.*;
import com.example.demo.service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@CrossOrigin(origins = "http://localhost:5000")
@RestController
@RequestMapping("/auth")
public class AuthController {
@Autowired
private AuthService authService;


@PostMapping("/register/staff")
public ResponseEntity<?> registerStaff(@RequestBody RegisterStaffDto dto){
Staff s = authService.registerStaff(dto);
return ResponseEntity.ok(s);
}


@PostMapping("/register/club")
public ResponseEntity<?> registerClub(@RequestBody RegisterClubDto dto){
Club c = authService.registerClub(dto);
return ResponseEntity.ok(c);
}


@PostMapping("/login")
public ResponseEntity<?> login(@RequestBody LoginRequest req){
boolean ok = authService.login(req);
if(ok) return ResponseEntity.ok("Login success");
return ResponseEntity.status(401).body("Invalid credentials or not approved yet");
}

@PostMapping("/forgot-password")
public ResponseEntity<?> forgotPassword(@RequestBody ForgotPasswordDto dto) {
    String result = authService.handleForgotPassword(dto);
    return ResponseEntity.ok(result);
}

@PostMapping("/reset-password")
public ResponseEntity<?> resetPassword(@RequestBody ResetPasswordDto dto) {
    String result = authService.handleResetPassword(dto);
    if (result.startsWith("Error")) {
        return ResponseEntity.status(400).body(result);
    }
    return ResponseEntity.ok(result);
}
}
