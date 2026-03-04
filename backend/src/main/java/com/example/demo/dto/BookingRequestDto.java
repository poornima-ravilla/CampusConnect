package com.example.demo.dto;


import lombok.Data;


@Data
public class BookingRequestDto {
private String requesterType; // STAFF or CLUB
private Long requesterId;
private String bookingType; // VEHICLE or AUDITORIUM
private String eventName;
private String auditorium; // MV or SJ (for auditorium bookings)
private String vehicleType; // Bus, Van, Car, etc. (for vehicle bookings)
private String startDate;
private String endDate;
private String startTime; // For vehicle bookings
private String endTime; // For vehicle bookings
private String description;
}