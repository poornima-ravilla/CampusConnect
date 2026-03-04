package com.example.demo.service;


import com.example.demo.dto.*;
import com.example.demo.entity.*;
import com.example.demo.repository.*;
import com.example.demo.service.EmailService;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import java.util.Optional;


@Service
public class AuthService {
@Autowired
private StaffRepository staffRepo;
@Autowired
private ClubRepository clubRepo;
@Autowired
private AdminRepository adminRepo;
@Autowired
private EmailService emailService;
@Autowired
private BCryptPasswordEncoder passwordEncoder;

public Staff registerStaff(RegisterStaffDto dto){
Staff s = new Staff();
s.setName(dto.getName());
s.setEmail(dto.getEmail());
// s.setPassword(dto.getPassword());
s.setPassword(passwordEncoder.encode(dto.getPassword()));
s.setDepartment(dto.getDepartment());
s.setStatus(ApprovalStatus.PENDING);
Staff saved = staffRepo.save(s);
// Send email notification to admin
emailService.sendRegistrationNotification("admin@campusconnect.edu", dto.getName(), "Staff");
return saved;
}


public Club registerClub(RegisterClubDto dto){
Club c = new Club();
c.setClubName(dto.getClubName());
c.setContactEmail(dto.getContactEmail());
// c.setPassword(dto.getPassword());
c.setPassword(passwordEncoder.encode(dto.getPassword()));
c.setStatus(ApprovalStatus.PENDING);
Club saved = clubRepo.save(c);
// Send email notification to admin
emailService.sendRegistrationNotification("admin@campusconnect.edu", dto.getClubName(), "Club");
return saved;
}


public boolean login(LoginRequest req){
String t = req.getUserType();
if("STAFF".equalsIgnoreCase(t)){
Optional<Staff> s = staffRepo.findByEmail(req.getUsernameOrEmail());
return s.filter(staff -> passwordEncoder.matches(req.getPassword(), staff.getPassword()) && staff.getStatus()==ApprovalStatus.APPROVED).isPresent();
}
if("CLUB".equalsIgnoreCase(t)){
Optional<Club> c = clubRepo.findByContactEmail(req.getUsernameOrEmail());
return c.filter(club -> passwordEncoder.matches(req.getPassword(), club.getPassword()) && club.getStatus()==ApprovalStatus.APPROVED).isPresent();
}
if("ADMIN".equalsIgnoreCase(t)){
Optional<Admin> a = adminRepo.findByEmail(req.getUsernameOrEmail());
return a.filter(admin -> passwordEncoder.matches(req.getPassword(), admin.getPassword())).isPresent();
}
return false;
}

public String handleForgotPassword(ForgotPasswordDto dto) {
    String role = dto.getRole().toLowerCase();
    String email = dto.getEmail();
    String resetToken = "RESET_" + System.currentTimeMillis(); // Simple token generation
    
    if ("staff".equals(role)) {
        Optional<Staff> staff = staffRepo.findByEmail(email);
        if (staff.isPresent()) {
            emailService.sendPasswordReset(email, resetToken);
            return "Password reset link has been sent to your email. Please check your inbox.";
        }
    } else if ("club".equals(role)) {
        Optional<Club> club = clubRepo.findByContactEmail(email);
        if (club.isPresent()) {
            emailService.sendPasswordReset(email, resetToken);
            return "Password reset link has been sent to your email. Please check your inbox.";
        }
    } else if ("admin".equals(role)) {
        Optional<Admin> admin = adminRepo.findByEmail(email);
        if (admin.isPresent()) {
            emailService.sendPasswordReset(email, resetToken);
            return "Password reset link has been sent to your email. Please check your inbox.";
        }
    }
    
    return "Email not found. Please check your email address.";
}

public String handleResetPassword(ResetPasswordDto dto) {
    String role = dto.getRole().toLowerCase();
    String email = dto.getEmail();
    String newPassword = dto.getNewPassword();
    
    if ("staff".equals(role)) {
        Optional<Staff> staff = staffRepo.findByEmail(email);
        if (staff.isPresent()) {
            Staff s = staff.get();
            // s.setPassword(newPassword);
            s.setPassword(passwordEncoder.encode(newPassword));
            staffRepo.save(s);
            return "Password reset successful. You can now login with your new password.";
        }
    } else if ("club".equals(role)) {
        Optional<Club> club = clubRepo.findByContactEmail(email);
        if (club.isPresent()) {
            Club c = club.get();
            // c.setPassword(newPassword);
            c.setPassword(passwordEncoder.encode(newPassword));
            clubRepo.save(c);
            return "Password reset successful. You can now login with your new password.";
        }
    } else if ("admin".equals(role)) {
        Optional<Admin> admin = adminRepo.findByEmail(email);
        if (admin.isPresent()) {
            Admin a = admin.get();
            // a.setPassword(newPassword);
            a.setPassword(passwordEncoder.encode(newPassword));
            adminRepo.save(a);
            return "Password reset successful. You can now login with your new password.";
        }
    }
    
    return "Error: Email not found. Please check your email address.";
}
}
