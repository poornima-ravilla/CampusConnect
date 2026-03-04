package com.example.demo.controller;


import com.example.demo.dto.BookingRequestDto;
import com.example.demo.entity.BookingRequestEntity;
import com.example.demo.service.BookingService;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;


@RestController
@CrossOrigin(origins = "http://localhost:5000")
@RequestMapping("/booking")
public class BookingController {
@Autowired
private BookingService bookingService;


@PostMapping("/request")
public ResponseEntity<?> createRequest(@RequestBody BookingRequestDto dto){
BookingRequestEntity r = bookingService.createRequest(dto);
return ResponseEntity.ok(r);
}

@GetMapping("/my")
public ResponseEntity<List<BookingRequestEntity>> getMyBookings(
        @RequestParam String requesterType,
        @RequestParam Long requesterId) {

    List<BookingRequestEntity> bookings = bookingService.getBookingsByRequester(requesterType, requesterId);
    return ResponseEntity.ok(bookings);
}

@GetMapping("/check-availability")
public ResponseEntity<?> checkAvailability(
        @RequestParam String bookingType,
        @RequestParam(required = false) String auditorium,
        @RequestParam String startDate,
        @RequestParam String endDate,
        @RequestParam(required = false) String startTime,
        @RequestParam(required = false) String endTime) {
    
    boolean available = bookingService.checkAvailability(bookingType, auditorium, startDate, endDate, startTime, endTime);
    return ResponseEntity.ok(Map.of("available", available));
}

@GetMapping("/history")
public ResponseEntity<List<Map<String, Object>>> getBookingHistory(
        @RequestParam String requesterType,
        @RequestParam Long requesterId) {
    
    List<Map<String, Object>> history = bookingService.getBookingHistory(requesterType, requesterId);
    return ResponseEntity.ok(history);
}

@GetMapping("/approved")
public ResponseEntity<List<com.example.demo.entity.AcceptedBooking>> getApprovedBookings(
        @RequestParam String requesterType,
        @RequestParam Long requesterId) {
    
    List<com.example.demo.entity.AcceptedBooking> bookings = bookingService.getApprovedBookings(requesterType, requesterId);
    return ResponseEntity.ok(bookings);
}

@GetMapping("/details/{id}")
public ResponseEntity<Map<String, Object>> getBookingDetails(
        @PathVariable Long id,
        @RequestParam(defaultValue = "REQUEST") String source) {

    Map<String, Object> details = bookingService.getBookingDetails(id, source);
    if (details == null) {
        return ResponseEntity.notFound().build();
    }
    return ResponseEntity.ok(details);
}

}
