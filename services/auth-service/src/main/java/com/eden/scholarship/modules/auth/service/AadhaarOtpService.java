package com.eden.scholarship.modules.auth.service;

import com.eden.scholarship.modules.auth.dto.AadhaarOtpResponse;
import com.eden.scholarship.modules.auth.dto.SendAadhaarOtpRequest;
import com.eden.scholarship.modules.auth.dto.VerifyAadhaarOtpRequest;
import com.eden.scholarship.modules.auth.entity.AadhaarOtp;
import com.eden.scholarship.modules.auth.repository.AadhaarOtpRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Optional;

@Slf4j
@Service
public class AadhaarOtpService {

    @Autowired
    private AadhaarOtpRepository aadhaarOtpRepository;

    @Value("${app.dev-mode:true}")
    private boolean devMode;

    private final SecureRandom random = new SecureRandom();

    @Transactional
    public AadhaarOtpResponse sendAadhaarOtp(SendAadhaarOtpRequest request) {
        String rawAadhaar = request.getAadhaarNumber() != null ? request.getAadhaarNumber().trim() : "";
        if (!rawAadhaar.matches("^[2-9]\\d{11}$")) {
            throw new IllegalArgumentException("Invalid Aadhaar number format. Aadhaar must be a 12-digit number starting with 2-9.");
        }

        // Check 60-second cooldown period
        Optional<AadhaarOtp> lastOtpOpt = aadhaarOtpRepository.findTopByAadhaarNumberOrderByCreatedAtDesc(rawAadhaar);
        if (lastOtpOpt.isPresent()) {
            AadhaarOtp lastOtp = lastOtpOpt.get();
            if (lastOtp.getCreatedAt() != null && lastOtp.getCreatedAt().isAfter(LocalDateTime.now().minusSeconds(60))) {
                throw new IllegalArgumentException("Please wait 60 seconds before generating a new Aadhaar verification code.");
            }
        }

        // Generate 6-digit development OTP
        String otpCode = String.format("%06d", random.nextInt(1000000));
        LocalDateTime expiresAt = LocalDateTime.now().plusMinutes(10);

        AadhaarOtp aadhaarOtp = AadhaarOtp.builder()
                .aadhaarNumber(rawAadhaar)
                .otpCode(otpCode)
                .expiresAt(expiresAt)
                .attemptCount(0)
                .isUsed(false)
                .isVerified(false)
                .build();

        aadhaarOtpRepository.save(aadhaarOtp);

        log.info("[AADHAAR OTP SERVICE] Development Aadhaar OTP generated for Aadhaar (Expiry: {})", expiresAt);

        return AadhaarOtpResponse.builder()
                .message("Development Aadhaar OTP generated successfully for testing.")
                .devOtp(devMode ? otpCode : null)
                .success(true)
                .build();
    }

    @Transactional
    public AadhaarOtpResponse verifyAadhaarOtp(VerifyAadhaarOtpRequest request) {
        String rawAadhaar = request.getAadhaarNumber() != null ? request.getAadhaarNumber().trim() : "";
        String submittedOtp = request.getOtp() != null ? request.getOtp().trim() : "";

        if (!rawAadhaar.matches("^[2-9]\\d{11}$")) {
            throw new IllegalArgumentException("Invalid Aadhaar number format.");
        }

        AadhaarOtp aadhaarOtp = aadhaarOtpRepository.findTopByAadhaarNumberOrderByCreatedAtDesc(rawAadhaar)
                .orElseThrow(() -> new IllegalArgumentException("No verification code found for this Aadhaar number. Please generate a code first."));

        if (aadhaarOtp.isUsed() || LocalDateTime.now().isAfter(aadhaarOtp.getExpiresAt())) {
            throw new IllegalArgumentException("Verification code has expired or already been used. Please generate a new code.");
        }

        if (aadhaarOtp.getAttemptCount() >= 5) {
            aadhaarOtp.setUsed(true);
            aadhaarOtpRepository.save(aadhaarOtp);
            throw new IllegalArgumentException("Maximum verification attempts exceeded. Please generate a new code.");
        }

        // Increment attempt count
        aadhaarOtp.setAttemptCount(aadhaarOtp.getAttemptCount() + 1);

        if (!aadhaarOtp.getOtpCode().equals(submittedOtp)) {
            aadhaarOtpRepository.save(aadhaarOtp);
            int remaining = 5 - aadhaarOtp.getAttemptCount();
            throw new IllegalArgumentException("Invalid verification code. " + remaining + " attempts remaining.");
        }

        // Mark OTP as verified and used
        aadhaarOtp.setVerified(true);
        aadhaarOtp.setUsed(true);
        aadhaarOtpRepository.save(aadhaarOtp);

        log.info("[AADHAAR OTP SERVICE] Aadhaar successfully verified for Aadhaar number");

        return AadhaarOtpResponse.builder()
                .message("Aadhaar verified successfully!")
                .success(true)
                .build();
    }

    @Transactional(readOnly = true)
    public boolean isAadhaarVerified(String aadhaarNumber) {
        if (aadhaarNumber == null || aadhaarNumber.isBlank()) return false;
        String rawAadhaar = aadhaarNumber.trim();
        Optional<AadhaarOtp> verifiedOtp = aadhaarOtpRepository.findTopByAadhaarNumberAndIsVerifiedTrueOrderByCreatedAtDesc(rawAadhaar);
        if (verifiedOtp.isEmpty()) return false;

        AadhaarOtp otp = verifiedOtp.get();
        return otp.getUpdatedAt() != null && otp.getUpdatedAt().isAfter(LocalDateTime.now().minusMinutes(30));
    }
}
