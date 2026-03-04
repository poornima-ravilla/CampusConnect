package com.example.demo.repository;


import com.example.demo.entity.ApprovalStatus;
import com.example.demo.entity.Staff;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;


public interface StaffRepository extends JpaRepository<Staff, Long> {
Optional<Staff> findByEmail(String email);
List<Staff> findByStatus(ApprovalStatus status);
}
