package com.eden.scholarship.modules.auth.repository;

import com.eden.scholarship.modules.auth.entity.AadhaarOtp;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface AadhaarOtpRepository extends JpaRepository<AadhaarOtp, Long> {
    Optional<AadhaarOtp> findTopByAadhaarNumberOrderByCreatedAtDesc(String aadhaarNumber);
    Optional<AadhaarOtp> findTopByAadhaarNumberAndIsVerifiedTrueOrderByCreatedAtDesc(String aadhaarNumber);
}
