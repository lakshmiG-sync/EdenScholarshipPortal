package com.eden.scholarship.modules.auth.service;

import com.eden.scholarship.client.NotificationClient;
import com.eden.scholarship.enums.UserStatus;
import com.eden.scholarship.exception.ResourceNotFoundException;
import com.eden.scholarship.modules.auth.dto.OtpResponse;
import com.eden.scholarship.modules.auth.dto.ResetPasswordRequest;
import com.eden.scholarship.modules.auth.dto.SendOtpRequest;
import com.eden.scholarship.modules.auth.dto.VerifyOtpRequest;
import com.eden.scholarship.modules.auth.entity.EmailOtp;
import com.eden.scholarship.modules.auth.entity.User;
import com.eden.scholarship.modules.auth.repository.EmailOtpRepository;
import com.eden.scholarship.modules.auth.repository.UserRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Optional;

@Slf4j
@Service
public class OtpService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private EmailOtpRepository emailOtpRepository;

    @Autowired
    private NotificationClient notificationClient;

    @Autowired
    private PasswordEncoder passwordEncoder;

    private final SecureRandom random = new SecureRandom();

    @Transactional
    public OtpResponse sendOtp(SendOtpRequest request) {
        String targetKey = request.getTargetEmail();
        if (targetKey == null || targetKey.isBlank()) {
            throw new IllegalArgumentException("Email address is required.");
        }

        String cleanEmail = targetKey.toLowerCase().trim();
        String purpose = request.getPurpose() != null && !request.getPurpose().isBlank()
                ? request.getPurpose().trim().toUpperCase()
                : "GENERAL_VERIFICATION";

        // Validate account existence for password-reset flow
        if ("PASSWORD_RESET".equalsIgnoreCase(purpose)) {
            if (!userRepository.existsByEmail(cleanEmail)) {
                throw new ResourceNotFoundException("No account found with email: " + cleanEmail);
            }
        }

        // Validate account non-existence for registration flows (allow unverified/pending registrations)
        if ("STUDENT_REGISTRATION".equalsIgnoreCase(purpose) || "ORGANIZATION_REGISTRATION".equalsIgnoreCase(purpose)) {
            Optional<User> existingUserOpt = userRepository.findByEmail(cleanEmail);
            if (existingUserOpt.isPresent()) {
                User existingUser = existingUserOpt.get();
                if (Boolean.TRUE.equals(existingUser.getEmailVerified()) && existingUser.getStatus() != UserStatus.PENDING) {
                    throw new IllegalArgumentException("This email address is already registered. Please sign in or use a different email.");
                }
            }
        }

        // Check 60-second cooldown period
        Optional<EmailOtp> lastOtpOpt = emailOtpRepository.findTopByEmailAndPurposeOrderByCreatedAtDesc(cleanEmail, purpose);
        if (lastOtpOpt.isPresent()) {
            EmailOtp lastOtp = lastOtpOpt.get();
            if (lastOtp.getCreatedAt() != null && lastOtp.getCreatedAt().isAfter(LocalDateTime.now().minusSeconds(60))) {
                throw new IllegalArgumentException("Please wait 60 seconds before requesting a new verification code.");
            }
        }

        // Generate cryptographically secure 6-digit OTP
        String otpCode = String.format("%06d", random.nextInt(1000000));
        LocalDateTime expiresAt = LocalDateTime.now().plusMinutes(10);

        EmailOtp emailOtp = EmailOtp.builder()
                .email(cleanEmail)
                .otpCode(otpCode)
                .purpose(purpose)
                .expiresAt(expiresAt)
                .attemptCount(0)
                .isUsed(false)
                .isVerified(false)
                .build();

        emailOtpRepository.save(emailOtp);

        log.info("[OTP SERVICE] Verification OTP generated for email: {} (Purpose: {}, Expiry: {})", cleanEmail, purpose, expiresAt);

        // Send email via NotificationClient
        try {
            notificationClient.sendOtpEmail(cleanEmail, otpCode, purpose);
        } catch (Exception e) {
            log.error("[OTP SERVICE] Failed to deliver OTP email to {}: {}", cleanEmail, e.getMessage());
        }

        return OtpResponse.builder()
                .message("Verification code sent successfully to " + cleanEmail)
                .devOtp(otpCode)
                .success(true)
                .build();
    }

    @Transactional
    public OtpResponse verifyOtp(VerifyOtpRequest request) {
        String targetKey = request.getTargetEmail();
        if (targetKey == null || targetKey.isBlank()) {
            throw new IllegalArgumentException("Email address is required.");
        }

        String cleanEmail = targetKey.toLowerCase().trim();
        String purpose = request.getPurpose() != null && !request.getPurpose().isBlank()
                ? request.getPurpose().trim().toUpperCase()
                : "GENERAL_VERIFICATION";

        String submittedOtp = request.getOtp() != null ? request.getOtp().trim() : "";

        EmailOtp emailOtp = emailOtpRepository.findTopByEmailAndPurposeOrderByCreatedAtDesc(cleanEmail, purpose)
                .orElseThrow(() -> new IllegalArgumentException("No verification code found. Please request a code."));

        if (emailOtp.isUsed() || LocalDateTime.now().isAfter(emailOtp.getExpiresAt())) {
            throw new IllegalArgumentException("Verification code has expired or already been used. Please request a new code.");
        }

        if (emailOtp.getAttemptCount() >= 5) {
            emailOtp.setUsed(true);
            emailOtpRepository.save(emailOtp);
            throw new IllegalArgumentException("Maximum verification attempts exceeded. Please request a new code.");
        }

        // Increment attempt count
        emailOtp.setAttemptCount(emailOtp.getAttemptCount() + 1);

        if (!emailOtp.getOtpCode().equals(submittedOtp)) {
            emailOtpRepository.save(emailOtp);
            int remaining = 5 - emailOtp.getAttemptCount();
            throw new IllegalArgumentException("Invalid verification code. " + remaining + " attempts remaining.");
        }

        // Mark OTP as verified and single-use
        emailOtp.setVerified(true);
        emailOtp.setUsed(true);
        emailOtpRepository.save(emailOtp);

        log.info("[OTP SERVICE] Email successfully verified: {} (Purpose: {})", cleanEmail, purpose);

        return OtpResponse.builder()
                .message("Email verified successfully!")
                .success(true)
                .build();
    }

    @Transactional(readOnly = true)
    public boolean isEmailVerified(String email, String purpose) {
        if (email == null || email.isBlank()) return false;
        String cleanEmail = email.toLowerCase().trim();
        String cleanPurpose = purpose.trim().toUpperCase();

        Optional<EmailOtp> verifiedOtp = emailOtpRepository.findTopByEmailAndPurposeAndIsVerifiedTrueOrderByCreatedAtDesc(cleanEmail, cleanPurpose);
        if (verifiedOtp.isEmpty()) return false;

        // Ensure verification occurred within the last 30 minutes
        EmailOtp otp = verifiedOtp.get();
        return otp.getUpdatedAt() != null && otp.getUpdatedAt().isAfter(LocalDateTime.now().minusMinutes(30));
    }

    @Transactional
    public OtpResponse resetPassword(ResetPasswordRequest request) {
        if (request.getEmail() == null || request.getEmail().isBlank()) {
            throw new IllegalArgumentException("Email address is required.");
        }

        String cleanEmail = request.getEmail().toLowerCase().trim();

        if (!isEmailVerified(cleanEmail, "PASSWORD_RESET")) {
            throw new IllegalStateException("OTP verification is required before resetting password.");
        }

        User user = userRepository.findByEmail(cleanEmail)
                .orElseThrow(() -> new ResourceNotFoundException("No account found with email: " + request.getEmail()));

        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);

        log.info("Password reset successfully for user email: {}", cleanEmail);

        return OtpResponse.builder()
                .message("Your password has been reset successfully.")
                .success(true)
                .build();
    }
}
