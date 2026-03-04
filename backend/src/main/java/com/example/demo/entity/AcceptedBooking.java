package com.example.demo.entity;


import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;


@Entity
@Table(name = "accepted_booking")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class AcceptedBooking {
@Id
@GeneratedValue(strategy = GenerationType.IDENTITY)
private Long id;


private String requesterType;
private Long requesterId;
private String bookingType;
private String eventName;
private String auditorium; // MV or SJ (for auditorium bookings)
private String vehicleType; // Bus, Van, Car, etc. (for vehicle bookings)
private String startDate;
private String endDate;
private String startTime; // For vehicle bookings
private String endTime; // For vehicle bookings
private String description;
private LocalDateTime acceptedAt = LocalDateTime.now();
}