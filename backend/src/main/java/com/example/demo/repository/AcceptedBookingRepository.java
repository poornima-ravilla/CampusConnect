package com.example.demo.repository;


import com.example.demo.entity.AcceptedBooking;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;


public interface AcceptedBookingRepository extends JpaRepository<AcceptedBooking, Long> {
    List<AcceptedBooking> findByRequesterTypeAndRequesterId(String requesterType, Long requesterId);
}