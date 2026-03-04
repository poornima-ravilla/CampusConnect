package com.example.demo.dto;


import lombok.Data;


@Data
public class LoginRequest {
private String userType; // STAFF | CLUB | ADMIN
private String usernameOrEmail;
private String password;
}