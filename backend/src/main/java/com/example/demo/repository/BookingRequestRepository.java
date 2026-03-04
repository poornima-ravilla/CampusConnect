package com.example.demo.repository;


import com.example.demo.entity.BookingRequestEntity;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;


public interface BookingRequestRepository extends JpaRepository<BookingRequestEntity, Long> {
    List<BookingRequestEntity> findByStatus(String status);
    List<BookingRequestEntity> findByRequesterTypeAndRequesterId(String requesterType, Long requesterId);
    List<BookingRequestEntity> findByRequesterTypeAndRequesterIdAndStatus(String requesterType, Long requesterId, String status);

}