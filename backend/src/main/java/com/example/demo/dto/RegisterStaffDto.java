package com.example.demo.dto;


import lombok.Data;


@Data
public class RegisterStaffDto {
private String name;
private String email;
private String password;
private String department;
}