package com.example.demo.repository;


import com.example.demo.entity.ApprovalStatus;
import com.example.demo.entity.Club;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;


public interface ClubRepository extends JpaRepository<Club, Long> {
Optional<Club> findByContactEmail(String email);
List<Club> findByStatus(ApprovalStatus status);
}
