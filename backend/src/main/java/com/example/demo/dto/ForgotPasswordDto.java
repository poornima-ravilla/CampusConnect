package com.example.demo.dto;

import lombok.Data;

@Data
public class ForgotPasswordDto {
    private String email;
    private String role; // staff, club, or admin
}


