package com.example.demo.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {
    
    @Autowired(required = false)
    private JavaMailSender mailSender;
    
    @Value("${spring.mail.username:}")
    private String fromEmail;
    
    private boolean isEmailConfigured() {
        return mailSender != null && fromEmail != null && !fromEmail.isEmpty() && !fromEmail.equals("your-email@gmail.com");
    }
    
    public void sendRegistrationNotification(String email, String name, String role) {
        String subject = "New Registration Request - " + role;
        String body = "A new " + role.toLowerCase() + " registration request has been received:\n\n" +
                     "Name: " + name + "\n" +
                     "Email: " + email + "\n\n" +
                     "Please review and approve/reject the registration in the admin dashboard.";
        
        sendEmail(email, subject, body);
        System.out.println("📧 Email Notification: Registration request from " + name + " (" + role + ") at " + email + " - Awaiting admin approval");
    }
    
    public void sendRegistrationApproval(String email, String name) {
        String subject = "Registration Approved - CampusConnect";
        String body = "Dear " + name + ",\n\n" +
                     "Your registration has been approved by the administrator.\n" +
                     "You can now login to CampusConnect using your registered credentials.\n\n" +
                     "Thank you for joining CampusConnect!";
        
        sendEmail(email, subject, body);
        System.out.println("📧 Email Notification: Registration approved for " + name + " at " + email + " - You can now login");
    }
    
    public void sendRegistrationRejection(String email, String name) {
        String subject = "Registration Status - CampusConnect";
        String body = "Dear " + name + ",\n\n" +
                     "Unfortunately, your registration request has been rejected.\n" +
                     "If you believe this is an error, please contact the administrator.\n\n" +
                     "Thank you for your interest in CampusConnect.";
        
        sendEmail(email, subject, body);
        System.out.println("📧 Email Notification: Registration rejected for " + name + " at " + email);
    }
    
    public void sendBookingRequestNotification(String adminEmail, String requesterName, String eventName) {
        String subject = "New Booking Request - " + eventName;
        String body = "A new booking request has been received:\n\n" +
                     "Event: " + eventName + "\n" +
                     "Requested by: " + requesterName + "\n\n" +
                     "Please review and approve/reject the booking in the admin dashboard.";
        
        sendEmail(adminEmail, subject, body);
        System.out.println("📧 Email Notification: New booking request from " + requesterName + " for event: " + eventName + " - Awaiting admin approval");
    }
    
    public void sendBookingApproval(String email, String eventName) {
        String subject = "Booking Approved - " + eventName;
        String body = "Dear User,\n\n" +
                     "Your booking request for \"" + eventName + "\" has been approved.\n" +
                     "You can view the details in your dashboard.\n\n" +
                     "Thank you for using CampusConnect!";
        
        sendEmail(email, subject, body);
        System.out.println("📧 Email Notification: Booking approved for event: " + eventName + " - Sent to " + email);
    }
    
    public void sendBookingRejection(String email, String eventName) {
        String subject = "Booking Request Status - " + eventName;
        String body = "Dear User,\n\n" +
                     "Unfortunately, your booking request for \"" + eventName + "\" has been rejected.\n" +
                     "If you have any questions, please contact the administrator.\n\n" +
                     "Thank you for using CampusConnect.";
        
        sendEmail(email, subject, body);
        System.out.println("📧 Email Notification: Booking rejected for event: " + eventName + " - Sent to " + email);
    }
    
    public void sendPasswordReset(String email, String resetToken) {
        String subject = "Password Reset Request - CampusConnect";
        String body = "Dear User,\n\n" +
                     "You have requested to reset your password.\n" +
                     "Reset Token: " + resetToken + "\n\n" +
                     "Please use this token to reset your password. If you did not request this, please ignore this email.\n\n" +
                     "Note: For security, please update your password after logging in.";
        
        sendEmail(email, subject, body);
        System.out.println("📧 Email Notification: Password reset link sent to " + email + " with token: " + resetToken);
    }
    
    private void sendEmail(String to, String subject, String body) {
        if (isEmailConfigured()) {
            try {
                SimpleMailMessage message = new SimpleMailMessage();
                message.setFrom(fromEmail);
                message.setTo(to);
                message.setSubject(subject);
                message.setText(body);
                mailSender.send(message);
            } catch (Exception e) {
                System.err.println("Failed to send email to " + to + ": " + e.getMessage());
                // Fall through to console logging
            }
        }
    }
}


