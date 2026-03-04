package com.example.demo.service;

import java.util.List;
import java.util.Optional;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.demo.entity.AcceptedBooking;
import com.example.demo.entity.ApprovalStatus;
import com.example.demo.entity.BookingRequestEntity;
import com.example.demo.entity.Club;
import com.example.demo.entity.Staff;
import com.example.demo.repository.*;
import com.example.demo.service.EmailService;
@Service 
public class AdminService {
@Autowired
private StaffRepository staffRepo;
@Autowired
private ClubRepository clubRepo;
@Autowired
private BookingRequestRepository requestRepo;
@Autowired
private AcceptedBookingRepository acceptedRepo;
@Autowired
private EmailService emailService;


public List<Staff> pendingStaff(){
return staffRepo.findAll().stream().filter(s->s.getStatus()==ApprovalStatus.PENDING).toList();
}


public List<Club> pendingClub(){
return clubRepo.findAll().stream().filter(c->c.getStatus()==ApprovalStatus.PENDING).toList();
}


public boolean approveStaff(Long id){
Optional<Staff> s=staffRepo.findById(id);
if(s.isPresent()){
Staff staff=s.get();
staff.setStatus(ApprovalStatus.APPROVED);
staffRepo.save(staff);
// Send approval email
emailService.sendRegistrationApproval(staff.getEmail(), staff.getName());
return true;
}
return false;
}


public boolean approveClub(Long id){
Optional<Club> c=clubRepo.findById(id);
if(c.isPresent()){
Club club=c.get();
club.setStatus(ApprovalStatus.APPROVED);
clubRepo.save(club);
// Send approval email
emailService.sendRegistrationApproval(club.getContactEmail(), club.getClubName());
return true;
}
return false;
}

public boolean rejectStaff(Long id){
Optional<Staff> s=staffRepo.findById(id);
if(s.isPresent()){
Staff staff=s.get();
staff.setStatus(ApprovalStatus.REJECTED);
staffRepo.save(staff);
// Send rejection email
emailService.sendRegistrationRejection(staff.getEmail(), staff.getName());
return true;
}
return false;
}

public boolean rejectClub(Long id){
Optional<Club> c=clubRepo.findById(id);
if(c.isPresent()){
Club club=c.get();
club.setStatus(ApprovalStatus.REJECTED);
clubRepo.save(club);
// Send rejection email
emailService.sendRegistrationRejection(club.getContactEmail(), club.getClubName());
return true;
}
return false;
}
public List<BookingRequestEntity> listRequests(){
return requestRepo.findAll();
}

public List<AcceptedBooking> listAcceptedBookings() {
    return acceptedRepo.findAll();
}

public List<AcceptedBooking> getUpcomingAcceptedBookings() {
    List<AcceptedBooking> allBookings = acceptedRepo.findAll();
    LocalDate today = LocalDate.now();
    DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd");
    
    return allBookings.stream()
        .filter(booking -> {
            try {
                LocalDate startDate = LocalDate.parse(booking.getStartDate(), formatter);
                return startDate.isAfter(today) || startDate.isEqual(today);
            } catch (Exception e) {
                return false;
            }
        })
        .toList();
}

public List<BookingRequestEntity> getPendingBookings() {
    return requestRepo.findByStatus("PENDING");
}


public boolean acceptRequest(Long requestId){
Optional<BookingRequestEntity> r = requestRepo.findById(requestId);
if(r.isPresent()){
BookingRequestEntity req = r.get();
AcceptedBooking ab = new AcceptedBooking();
ab.setRequesterType(req.getRequesterType());
ab.setRequesterId(req.getRequesterId());
ab.setBookingType(req.getBookingType());
ab.setEventName(req.getEventName());
ab.setAuditorium(req.getAuditorium());
ab.setVehicleType(req.getVehicleType());
ab.setStartDate(req.getStartDate());
ab.setEndDate(req.getEndDate());
ab.setStartTime(req.getStartTime());
ab.setEndTime(req.getEndTime());
ab.setDescription(req.getDescription());
acceptedRepo.save(ab);

// Get requester email for notification
String requesterEmail = getRequesterEmail(req.getRequesterType(), req.getRequesterId());
emailService.sendBookingApproval(requesterEmail, req.getEventName());

requestRepo.delete(req);
return true;
}
return false;
}

public boolean rejectBooking(Long requestId) {
    Optional<BookingRequestEntity> r = requestRepo.findById(requestId);
    if (r.isPresent()) {
        BookingRequestEntity req = r.get();
        
        // Set status to REJECTED instead of deleting
        req.setStatus("REJECTED");
        requestRepo.save(req);
        
        // Get requester email for notification
        String requesterEmail = getRequesterEmail(req.getRequesterType(), req.getRequesterId());
        emailService.sendBookingRejection(requesterEmail, req.getEventName());
        
        return true;
    }
    return false;
}

private String getRequesterEmail(String requesterType, Long requesterId) {
    if ("STAFF".equalsIgnoreCase(requesterType)) {
        return staffRepo.findById(requesterId).map(Staff::getEmail).orElse("unknown@example.com");
    } else if ("CLUB".equalsIgnoreCase(requesterType)) {
        return clubRepo.findById(requesterId).map(Club::getContactEmail).orElse("unknown@example.com");
    }
    return "unknown@example.com";
}
}