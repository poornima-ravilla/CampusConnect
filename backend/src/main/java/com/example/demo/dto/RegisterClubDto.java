package com.example.demo.dto;


import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;


@Data
public class RegisterClubDto {
private String clubName;
@JsonProperty("email")
private String contactEmail;
private String password;
}
