package com.example.demo.dto;

import lombok.Data;

@Data
public class ResetPasswordDto {
    private String email;
    private String role;
    private String newPassword;
    private String token; // For future implementation with email tokens
}


