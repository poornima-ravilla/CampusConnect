package com.example.demo.entity;


import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;


@Entity
@Table(name = "request")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class BookingRequestEntity {
@Id
@GeneratedValue(strategy = GenerationType.IDENTITY)
private Long id;


private String requesterType; // STAFF or CLUB
private Long requesterId;


private String bookingType; // VEHICLE or AUDITORIUM
private String eventName; // Event name or reason
private String auditorium; // MV or SJ (for auditorium bookings)
private String vehicleType; // Bus, Van, Car, etc. (for vehicle bookings)
private String startDate;
private String endDate;
private String startTime; // For vehicle bookings
private String endTime; // For vehicle bookings
private String description; // Additional notes

private String status = "PENDING"; // PENDING / APPROVED / REJECTED
private LocalDateTime createdAt = LocalDateTime.now();
}