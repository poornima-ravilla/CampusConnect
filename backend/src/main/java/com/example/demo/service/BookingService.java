package com.example.demo.service;


import com.example.demo.dto.BookingRequestDto;
import com.example.demo.entity.*;
import com.example.demo.repository.*;
import com.example.demo.service.EmailService;

import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;


@Service
public class BookingService {
@Autowired
private BookingRequestRepository requestRepo;
@Autowired
private AcceptedBookingRepository acceptedRepo;
@Autowired
private EmailService emailService;
@Autowired
private StaffRepository staffRepo;
@Autowired
private ClubRepository clubRepo;


public BookingRequestEntity createRequest(BookingRequestDto dto){
BookingRequestEntity r = new BookingRequestEntity();
r.setRequesterType(dto.getRequesterType());
r.setRequesterId(dto.getRequesterId());
r.setBookingType(dto.getBookingType());
r.setEventName(dto.getEventName());
r.setAuditorium(dto.getAuditorium());
r.setVehicleType(dto.getVehicleType());
r.setStartDate(dto.getStartDate());
r.setEndDate(dto.getEndDate());
r.setStartTime(dto.getStartTime());
r.setEndTime(dto.getEndTime());
r.setDescription(dto.getDescription());
BookingRequestEntity saved = requestRepo.save(r);

// Send email notification to admin
String requesterName = getRequesterName(dto.getRequesterType(), dto.getRequesterId());
emailService.sendBookingRequestNotification("admin@campusconnect.edu", requesterName, dto.getEventName());

return saved;
}

private String getRequesterName(String requesterType, Long requesterId) {
    if ("STAFF".equalsIgnoreCase(requesterType)) {
        return staffRepo.findById(requesterId).map(Staff::getName).orElse("Staff Member");
    } else if ("CLUB".equalsIgnoreCase(requesterType)) {
        return clubRepo.findById(requesterId).map(Club::getClubName).orElse("Club");
    }
    return "User";
}

public List<BookingRequestEntity> getBookingsByRequester(String requesterType, Long requesterId) {
    return requestRepo.findByRequesterTypeAndRequesterId(requesterType, requesterId);
}

public boolean checkAvailability(String bookingType, String auditorium, String startDate, String endDate, String startTime, String endTime) {
    DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd");
    LocalDate requestedStart = LocalDate.parse(startDate, formatter);
    LocalDate requestedEnd = LocalDate.parse(endDate, formatter);
    
    // Check accepted bookings
    List<AcceptedBooking> acceptedBookings = acceptedRepo.findAll();
    for (AcceptedBooking booking : acceptedBookings) {
        if (!booking.getBookingType().equalsIgnoreCase(bookingType)) continue;
        
        if ("AUDITORIUM".equalsIgnoreCase(bookingType)) {
            if (auditorium != null && !auditorium.equals(booking.getAuditorium())) continue;
        }
        
        LocalDate bookingStart = LocalDate.parse(booking.getStartDate(), formatter);
        LocalDate bookingEnd = LocalDate.parse(booking.getEndDate(), formatter);
        
        // Check for date overlap
        if (!(requestedEnd.isBefore(bookingStart) || requestedStart.isAfter(bookingEnd))) {
            // For vehicles, also check time overlap if times are provided
            if ("VEHICLE".equalsIgnoreCase(bookingType) && startTime != null && endTime != null 
                && booking.getStartTime() != null && booking.getEndTime() != null) {
                // If same date, check time overlap
                if (requestedStart.equals(bookingStart) || requestedEnd.equals(bookingEnd) 
                    || (requestedStart.isBefore(bookingEnd) && requestedEnd.isAfter(bookingStart))) {
                    if (isTimeOverlap(startTime, endTime, booking.getStartTime(), booking.getEndTime())) {
                        return false; // Time overlap detected
                    }
                }
            } else {
                return false; // Not available - dates overlap
            }
        }
    }
    
    // Check pending bookings (they might also block availability)
    List<BookingRequestEntity> pendingBookings = requestRepo.findByStatus("PENDING");
    for (BookingRequestEntity booking : pendingBookings) {
        if (!booking.getBookingType().equalsIgnoreCase(bookingType)) continue;
        
        if ("AUDITORIUM".equalsIgnoreCase(bookingType)) {
            if (auditorium != null && !auditorium.equals(booking.getAuditorium())) continue;
        }
        
        LocalDate bookingStart = LocalDate.parse(booking.getStartDate(), formatter);
        LocalDate bookingEnd = LocalDate.parse(booking.getEndDate(), formatter);
        
        // Check for date overlap
        if (!(requestedEnd.isBefore(bookingStart) || requestedStart.isAfter(bookingEnd))) {
            // For vehicles, also check time overlap if times are provided
            if ("VEHICLE".equalsIgnoreCase(bookingType) && startTime != null && endTime != null 
                && booking.getStartTime() != null && booking.getEndTime() != null) {
                // If same date, check time overlap
                if (requestedStart.equals(bookingStart) || requestedEnd.equals(bookingEnd) 
                    || (requestedStart.isBefore(bookingEnd) && requestedEnd.isAfter(bookingStart))) {
                    if (isTimeOverlap(startTime, endTime, booking.getStartTime(), booking.getEndTime())) {
                        return false; // Time overlap detected
                    }
                }
            } else {
                return false; // Not available - dates overlap
            }
        }
    }
    
    return true; // Available
}

private boolean isTimeOverlap(String start1, String end1, String start2, String end2) {
    // Simple time comparison (HH:mm format)
    // If start1 < end2 and end1 > start2, there's an overlap
    return start1.compareTo(end2) < 0 && end1.compareTo(start2) > 0;
}

public List<com.example.demo.entity.AcceptedBooking> getApprovedBookings(String requesterType, Long requesterId) {
    return acceptedRepo.findByRequesterTypeAndRequesterId(requesterType, requesterId);
}

public List<Map<String, Object>> getBookingHistory(String requesterType, Long requesterId) {
    List<Map<String, Object>> history = new java.util.ArrayList<>();
    
    // Get all pending bookings
    List<BookingRequestEntity> pendingBookings = requestRepo.findByRequesterTypeAndRequesterIdAndStatus(requesterType, requesterId, "PENDING");
    for (BookingRequestEntity booking : pendingBookings) {
        history.add(buildRequestBookingMap(booking));
    }
    
    // Get all accepted bookings
    List<AcceptedBooking> acceptedBookings = acceptedRepo.findByRequesterTypeAndRequesterId(requesterType, requesterId);
    for (AcceptedBooking booking : acceptedBookings) {
        history.add(buildAcceptedBookingMap(booking));
    }
    
    // Get rejected bookings (status = REJECTED in request table)
    List<BookingRequestEntity> rejectedBookings = requestRepo.findByRequesterTypeAndRequesterIdAndStatus(requesterType, requesterId, "REJECTED");
    for (BookingRequestEntity booking : rejectedBookings) {
        history.add(buildRequestBookingMap(booking));
    }
    
    return history;
}

public Map<String, Object> getBookingDetails(Long bookingId, String source) {
    if ("ACCEPTED".equalsIgnoreCase(source)) {
        return acceptedRepo.findById(bookingId)
                .map(this::buildAcceptedBookingMap)
                .orElse(null);
    }

    // Default to request repository
    return requestRepo.findById(bookingId)
            .map(this::buildRequestBookingMap)
            .orElse(null);
}

private Map<String, Object> buildRequestBookingMap(BookingRequestEntity booking) {
    Map<String, Object> bookingMap = new HashMap<>();
    bookingMap.put("id", booking.getId());
    bookingMap.put("requesterType", booking.getRequesterType());
    bookingMap.put("requesterId", booking.getRequesterId());
    bookingMap.put("bookingType", booking.getBookingType());
    bookingMap.put("eventName", booking.getEventName());
    bookingMap.put("purpose", booking.getEventName());
    bookingMap.put("auditorium", booking.getAuditorium());
    bookingMap.put("vehicleType", booking.getVehicleType());
    bookingMap.put("startDate", booking.getStartDate());
    bookingMap.put("endDate", booking.getEndDate());
    bookingMap.put("startTime", booking.getStartTime());
    bookingMap.put("endTime", booking.getEndTime());
    bookingMap.put("description", booking.getDescription());
    bookingMap.put("reason", booking.getDescription());
    bookingMap.put("status", booking.getStatus());
    bookingMap.put("createdAt", booking.getCreatedAt());
    bookingMap.put("source", "REQUEST");
    appendRequesterDetails(bookingMap, booking.getRequesterType(), booking.getRequesterId());
    return bookingMap;
}

private Map<String, Object> buildAcceptedBookingMap(AcceptedBooking booking) {
    Map<String, Object> bookingMap = new HashMap<>();
    bookingMap.put("id", booking.getId());
    bookingMap.put("requesterType", booking.getRequesterType());
    bookingMap.put("requesterId", booking.getRequesterId());
    bookingMap.put("bookingType", booking.getBookingType());
    bookingMap.put("eventName", booking.getEventName());
    bookingMap.put("purpose", booking.getEventName());
    bookingMap.put("auditorium", booking.getAuditorium());
    bookingMap.put("vehicleType", booking.getVehicleType());
    bookingMap.put("startDate", booking.getStartDate());
    bookingMap.put("endDate", booking.getEndDate());
    bookingMap.put("startTime", booking.getStartTime());
    bookingMap.put("endTime", booking.getEndTime());
    bookingMap.put("description", booking.getDescription());
    bookingMap.put("reason", booking.getDescription());
    bookingMap.put("status", "APPROVED");
    bookingMap.put("acceptedAt", booking.getAcceptedAt());
    bookingMap.put("source", "ACCEPTED");
    appendRequesterDetails(bookingMap, booking.getRequesterType(), booking.getRequesterId());
    return bookingMap;
}

private void appendRequesterDetails(Map<String, Object> bookingMap, String requesterType, Long requesterId) {
    if ("STAFF".equalsIgnoreCase(requesterType)) {
        staffRepo.findById(requesterId).ifPresent(staff -> {
            bookingMap.put("requesterName", staff.getName());
            bookingMap.put("requesterEmail", staff.getEmail());
            bookingMap.put("department", staff.getDepartment());
        });
    } else if ("CLUB".equalsIgnoreCase(requesterType)) {
        clubRepo.findById(requesterId).ifPresent(club -> {
            bookingMap.put("requesterName", club.getClubName());
            bookingMap.put("requesterEmail", club.getContactEmail());
            bookingMap.put("clubName", club.getClubName());
        });
    }
    bookingMap.putIfAbsent("requesterName", "Unknown");
}
}
