package com.eden.scholarship.modules.auth.controller;

import com.eden.scholarship.dto.OrganizationRegisterRequest;
import com.eden.scholarship.dto.StudentRegisterRequest;
import com.eden.scholarship.modules.auth.dto.*;
import com.eden.scholarship.modules.auth.service.AuthService;
import com.eden.scholarship.modules.auth.service.OtpService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    @Autowired
    private AuthService authService;

    @Autowired
    private OtpService otpService;

    @PostMapping("/register/student")
    public ResponseEntity<AuthResponse> registerStudent(@Valid @RequestBody StudentRegisterRequest req) {
        AuthResponse response = authService.registerStudent(req);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @PostMapping("/register/organization")
    public ResponseEntity<AuthResponse> registerOrganization(@Valid @RequestBody OrganizationRegisterRequest req) {
        AuthResponse response = authService.registerOrganization(req);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    /**
     * Internal endpoint for scholarship-service: create/activate an invited
     * organization member account (VERIFIER / TRANSACTION_MANAGER).
     */
    @PostMapping("/internal/members/accept")
    public ResponseEntity<java.util.Map<String, Object>> acceptOrganizationMemberInternal(@RequestBody java.util.Map<String, Object> req) {
        String email = (String) req.get("email");
        String password = (String) req.get("password");
        String role = (String) req.get("role");
        String status = (String) req.get("status");
        Long organizationId = req.get("organizationId") != null ? Long.valueOf(req.get("organizationId").toString()) : null;

        com.eden.scholarship.modules.auth.entity.User user =
                authService.acceptOrganizationMemberInternal(email, password, role, status, organizationId);

        return ResponseEntity.ok(java.util.Map.of(
                "message", "Organization member account activated successfully",
                "userId", user.getId(),
                "email", user.getEmail(),
                "role", user.getRole().name(),
                "organizationId", user.getOrganizationId() != null ? user.getOrganizationId() : 0
        ));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest req) {
        AuthResponse response = authService.login(req);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/send-otp")
    public ResponseEntity<OtpResponse> sendOtp(@Valid @RequestBody SendOtpRequest req) {
        OtpResponse response = otpService.sendOtp(req);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/verify-otp")
    public ResponseEntity<OtpResponse> verifyOtp(@Valid @RequestBody VerifyOtpRequest req) {
        OtpResponse response = otpService.verifyOtp(req);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/reset-password")
    public ResponseEntity<OtpResponse> resetPassword(@Valid @RequestBody ResetPasswordRequest req) {
        OtpResponse response = otpService.resetPassword(req);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/internal/users/status")
    public ResponseEntity<java.util.Map<String, Object>> updateUserStatusInternal(@RequestBody java.util.Map<String, Object> req) {
        String email = req.get("email") != null ? req.get("email").toString() : null;
        Long userId = req.get("userId") != null ? Long.valueOf(req.get("userId").toString()) : null;
        String status = req.get("status") != null ? req.get("status").toString() : null;
        String role = req.get("role") != null ? req.get("role").toString() : null;

        com.eden.scholarship.modules.auth.entity.User updatedUser = authService.updateUserStatusAndRole(email, userId, status, role);

        return ResponseEntity.ok(java.util.Map.of(
                "message", "User status updated successfully",
                "userId", updatedUser.getId(),
                "email", updatedUser.getEmail(),
                "role", updatedUser.getRole().name(),
                "status", updatedUser.getStatus().name()
        ));
    }
}
