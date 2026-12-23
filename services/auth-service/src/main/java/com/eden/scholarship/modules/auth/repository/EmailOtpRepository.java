package com.eden.scholarship.modules.auth.repository;

import com.eden.scholarship.modules.auth.entity.EmailOtp;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface EmailOtpRepository extends JpaRepository<EmailOtp, Long> {

    Optional<EmailOtp> findTopByEmailAndPurposeOrderByCreatedAtDesc(String email, String purpose);

    Optional<EmailOtp> findTopByEmailAndPurposeAndIsVerifiedTrueOrderByCreatedAtDesc(String email, String purpose);
}
