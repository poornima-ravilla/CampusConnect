package com.example.demo.entity;


import jakarta.persistence.*;
import lombok.*;


@Entity
@Table(name = "staff")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Staff {
@Id
@GeneratedValue(strategy = GenerationType.IDENTITY)
private Long id;


private String name;
@Column(unique = true)
private String email;
private String password; // store hashed password in production
private String department;

@Enumerated(EnumType.STRING)
private ApprovalStatus status = ApprovalStatus.PENDING;
}
