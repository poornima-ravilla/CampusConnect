package com.example.demo.entity;


import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.*;


@Entity
@Table(name = "club")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Club {
@Id
@GeneratedValue(strategy = GenerationType.IDENTITY)
private Long id;


private String clubName;
@JsonProperty("email")
private String contactEmail;
private String password;


@Enumerated(EnumType.STRING)
private ApprovalStatus status = ApprovalStatus.PENDING;
}
