package com.example.demo.controller;

import java.util.Optional;
import com.example.demo.entity.ApprovalStatus;
import com.example.demo.entity.Club;
import com.example.demo.entity.Staff;
// import com.example.demo.entity.Club;
import com.example.demo.repository.AdminRepository;
import com.example.demo.repository.ClubRepository;
import com.example.demo.repository.StaffRepository;
import com.example.demo.entity.Admin;
import com.example.demo.service.AdminService;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;


@RestController
@RequestMapping("/admin")
@CrossOrigin(origins = "http://localhost:5000")
public class AdminController {
@Autowired
private AdminService adminService;
@Autowired
    private AdminRepository adminRepo;
@Autowired
    private StaffRepository staffRepo;
@Autowired
    private ClubRepository clubRepo;
// @PostMapping("/login")
//     public ResponseEntity<String> login(@RequestBody Admin admin) {
//         Admin a = adminRepo.findByEmail(admin.getEmail()).orElse(null);

//         if (a == null || !a.getPassword().equals(admin.getPassword())) {
//             return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid credentials");
//         }
        
//         return ResponseEntity.ok("Login success");
//     }

@PostMapping("/login")
public ResponseEntity<?> login(@RequestBody Admin admin) {
    Admin a = adminRepo.findByEmail(admin.getEmail()).orElse(null);

    if (a == null || !a.getPassword().equals(admin.getPassword())) {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("message", "Invalid credentials"));
    }

    // ✅ Return structured data with id and name (use email as name if name not available)
    String adminName = a.getEmail().split("@")[0]; // Use email prefix as name
    return ResponseEntity.ok(Map.of(
        "message", "Login success",
        "id", a.getId(),
        "name", adminName,
        "email", a.getEmail(),
        "role", "admin"
    ));
}


@GetMapping("/pending/staff")
public ResponseEntity<?> pendingStaff(){
return ResponseEntity.ok(adminService.pendingStaff());
}


@GetMapping("/pending/club")
public ResponseEntity<?> pendingClub(){
return ResponseEntity.ok(adminService.pendingClub());
}


@PostMapping("/approve/staff/{id}")
public ResponseEntity<?> approveStaff(@PathVariable Long id){
boolean ok = adminService.approveStaff(id);
return ok? ResponseEntity.ok("Approved") : ResponseEntity.badRequest().body("Not found");
}


@PostMapping("/approve/club/{id}")
public ResponseEntity<?> approveClub(@PathVariable Long id){
boolean ok = adminService.approveClub(id);
return ok? ResponseEntity.ok("Approved") : ResponseEntity.badRequest().body("Not found");
}


@GetMapping("/requests")
public ResponseEntity<?> listRequests(){
return ResponseEntity.ok(adminService.listRequests());
}


@PostMapping("/requests/{id}/accept")
public ResponseEntity<?> acceptRequest(@PathVariable Long id){
boolean ok = adminService.acceptRequest(id);
return ok? ResponseEntity.ok("Accepted") : ResponseEntity.badRequest().body("Not found");
}

@PostMapping("/reject/staff/{id}")
public ResponseEntity<?> rejectStaff(@PathVariable Long id){
    Optional<Staff> s = staffRepo.findById(id);
    if(s.isPresent()){
        Staff staff = s.get();
        staff.setStatus(ApprovalStatus.REJECTED);
        staffRepo.save(staff);
        // Send rejection email
        adminService.rejectStaff(id);
        return ResponseEntity.ok("Staff Rejected");
    }
    return ResponseEntity.badRequest().body("Staff not found");
}

@PostMapping("/reject/club/{id}")
public ResponseEntity<?> rejectClub(@PathVariable Long id){
    Optional<Club> c = clubRepo.findById(id);
    if(c.isPresent()){
        Club club = c.get();
        club.setStatus(ApprovalStatus.REJECTED);
        clubRepo.save(club);
        // Send rejection email
        adminService.rejectClub(id);
        return ResponseEntity.ok("Club Rejected");
    }
    return ResponseEntity.badRequest().body("Club not found");
}

@GetMapping("/pending/bookings")
public ResponseEntity<?> pendingBookings() {
    return ResponseEntity.ok(adminService.getPendingBookings());
}

@GetMapping("/accepted/bookings")
public ResponseEntity<?> getAcceptedBookings() {
    return ResponseEntity.ok(adminService.listAcceptedBookings());
}

@GetMapping("/accepted/bookings/upcoming")
public ResponseEntity<?> getUpcomingAcceptedBookings() {
    return ResponseEntity.ok(adminService.getUpcomingAcceptedBookings());
}

@PostMapping("/approve/booking/{id}")
public ResponseEntity<?> approveBooking(@PathVariable Long id) {
    boolean ok = adminService.acceptRequest(id);
    if (ok) {
        return ResponseEntity.ok("Booking approved successfully");
    }
    return ResponseEntity.badRequest().body("Booking not found");
}

@DeleteMapping("/reject/booking/{id}")
public ResponseEntity<?> rejectBooking(@PathVariable Long id) {
    boolean ok = adminService.rejectBooking(id);
    if (ok) {
        return ResponseEntity.ok("Booking rejected");
    }
    return ResponseEntity.badRequest().body("Booking not found");
}
}
