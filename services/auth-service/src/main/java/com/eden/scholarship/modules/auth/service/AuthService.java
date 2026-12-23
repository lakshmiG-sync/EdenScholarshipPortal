package com.eden.scholarship.modules.auth.service;

import com.eden.scholarship.dto.OrganizationRegisterRequest;
import com.eden.scholarship.dto.StudentRegisterRequest;
import com.eden.scholarship.enums.Role;
import com.eden.scholarship.enums.UserStatus;
import com.eden.scholarship.exception.DuplicateResourceException;
import com.eden.scholarship.modules.auth.dto.*;
import com.eden.scholarship.modules.auth.entity.User;
import com.eden.scholarship.modules.auth.repository.UserRepository;
import com.eden.scholarship.security.JwtTokenProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.Map;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtTokenProvider tokenProvider;

    @Autowired
    private OtpService otpService;

    @Value("${services.student-service.url:http://localhost:8082}")
    private String studentServiceUrl;

    @Value("${services.scholarship-service.url:http://localhost:8084}")
    private String scholarshipServiceUrl;

    @Autowired
    private org.springframework.jdbc.core.JdbcTemplate jdbcTemplate;

    @jakarta.annotation.PostConstruct
    public void initSchema() {
        try {
            jdbcTemplate.execute("ALTER TABLE users MODIFY COLUMN role VARCHAR(50)");
        } catch (Exception e) {
            System.out.println("Role column alter attempt: " + e.getMessage());
        }
    }

    private final RestTemplate restTemplate = new RestTemplate();

    @Transactional
    public AuthResponse registerStudent(StudentRegisterRequest req) {
        String email = req.getEmail() != null ? req.getEmail().trim().toLowerCase() : "";

        // 0. Enforce Real OTP Verification
        if (!otpService.isEmailVerified(email, "STUDENT_REGISTRATION")) {
            throw new IllegalArgumentException("Email address has not been verified via OTP. Please verify your email before registering.");
        }

        // 1. Strict Duplicate check for User Email in auth_db
        if (userRepository.existsByEmail(email)) {
            throw new DuplicateResourceException("This email address is already registered.", "DUPLICATE_EMAIL");
        }

        User user = User.builder()
                .email(email)
                .passwordHash(passwordEncoder.encode(req.getPassword()))
                .role(Role.STUDENT)
                .status(UserStatus.ACTIVE)
                .emailVerified(true)
                .build();

        user = userRepository.save(user);

        // Notify student-service via REST call to initialize profile
        try {
            Map<String, Object> body = new HashMap<>();
            body.put("userId", user.getId());
            body.put("email", user.getEmail());
            body.put("firstName", req.getFirstName());
            body.put("lastName", req.getLastName());
            body.put("dob", req.getDob());
            body.put("gender", req.getGender());
            body.put("phone", req.getMobile());
            body.put("aadhaarNumber", req.getAadhaarNumber());
            body.put("address", req.getAddress());
            body.put("pinCode", req.getPinCode());
            body.put("city", req.getCity());
            body.put("state", req.getState());
            body.put("country", req.getCountry());
            restTemplate.postForLocation(studentServiceUrl + "/api/students/internal/init", body);
        } catch (Exception e) {
            // Profile will be initialized on-demand by student-service if needed
        }

        String jwt = tokenProvider.generateToken(user.getEmail(), user.getId(), user.getRole().name(), user.getStatus().name());

        return AuthResponse.builder()
                .token(jwt)
                .role(Role.STUDENT)
                .userId(user.getId())
                .email(user.getEmail())
                .message("Student registered successfully!")
                .build();
    }

    @Transactional
    public AuthResponse registerOrganization(OrganizationRegisterRequest req) {
        String email = req.getEmail() != null ? req.getEmail().trim().toLowerCase() : "";

        if (userRepository.existsByEmail(email)) {
            throw new DuplicateResourceException("This official email address is already registered.", "DUPLICATE_EMAIL");
        }

        User user = User.builder()
                .email(email)
                .passwordHash(passwordEncoder.encode(req.getPassword()))
                .role(Role.ORGANIZATION_OWNER)
                .status(UserStatus.PENDING)
                .emailVerified(false)
                .build();

        user = userRepository.save(user);

        // Automatically dispatch verification OTP for organization email verification
        try {
            SendOtpRequest otpReq = new SendOtpRequest();
            otpReq.setEmail(email);
            otpReq.setEmailOrPhone(email);
            otpReq.setPurpose("ORGANIZATION_REGISTRATION");
            otpService.sendOtp(otpReq);
        } catch (Exception e) {
            // Logged silently
        }

        // Notify scholarship-service via REST call to create the Organization + owner membership
        Long organizationId = null;
        try {
            Map<String, Object> body = new HashMap<>();
            body.put("userId", user.getId());
            body.put("email", user.getEmail());
            body.put("firstName", req.getFirstName());
            body.put("lastName", req.getLastName());
            body.put("phone", req.getPhone());
            body.put("organizationName", req.getOrganizationName());
            body.put("organizationType", req.getOrganizationType());
            body.put("registrationNumber", req.getRegistrationNumber());
            body.put("taxIdentifier", req.getTaxIdentifier());
            body.put("website", req.getWebsite());
            body.put("designation", req.getDesignation());
            body.put("employeeId", req.getEmployeeId());
            body.put("officeAddress", req.getOfficeAddress());
            body.put("syntheticTestCase", req.getSyntheticTestCase());
            body.put("environment", req.getEnvironment());

            body.put("profilePhotoFileName", req.getProfilePhotoFileName());
            body.put("governmentIdFileName", req.getGovernmentIdFileName());
            body.put("employeeIdFileName", req.getEmployeeIdFileName());
            body.put("roleProofFileName", req.getRoleProofFileName());
            body.put("registrationCertFileName", req.getRegistrationCertFileName());
            body.put("panTaxFileName", req.getPanTaxFileName());
            body.put("addressProofFileName", req.getAddressProofFileName());
            body.put("accreditationFileName", req.getAccreditationFileName());
            body.put("authorizationLetterFileName", req.getAuthorizationLetterFileName());
            body.put("boardResolutionFileName", req.getBoardResolutionFileName());
            body.put("constitutionBylawsFileName", req.getConstitutionBylawsFileName());
            body.put("bankProofFileName", req.getBankProofFileName());

            @SuppressWarnings("unchecked")
            Map<String, Object> orgResp = restTemplate.postForObject(
                    scholarshipServiceUrl + "/api/organizations/internal/init", body, Map.class);
            if (orgResp != null && orgResp.get("organizationId") != null) {
                organizationId = Long.valueOf(orgResp.get("organizationId").toString());
            }
        } catch (Exception e) {
            // Organization creation retried on demand; user remains PENDING until admin approval
        }

        // Persist tenant binding on the user so every JWT carries the organizationId claim
        if (organizationId != null) {
            user.setOrganizationId(organizationId);
            user = userRepository.save(user);
        }

        return AuthResponse.builder()
                .token(null)
                .role(Role.ORGANIZATION_OWNER)
                .userId(user.getId())
                .email(user.getEmail())
                .message("Registration submitted successfully. Your organization will be activated after Organization Admin approval.")
                .build();
    }

    /**
     * Internal endpoint support: create/activate an organization member account
     * (VERIFIER / TRANSACTION_MANAGER) invited by an Organization Owner.
     */
    @Transactional
    public User acceptOrganizationMemberInternal(String email, String password, String role, String status, Long organizationId) {
        String normalizedEmail = email != null ? email.trim().toLowerCase() : "";

        User user = userRepository.findByEmail(normalizedEmail).orElse(null);
        if (user == null) {
            user = User.builder()
                    .email(normalizedEmail)
                    .build();
        }

        user.setPasswordHash(passwordEncoder.encode(password));
        try {
            user.setRole(Role.valueOf(role != null ? role.toUpperCase().trim() : "VERIFIER"));
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("Invalid role for organization member: " + role);
        }
        try {
            user.setStatus(UserStatus.valueOf(status != null ? status.toUpperCase().trim() : "ACTIVE"));
        } catch (IllegalArgumentException e) {
            user.setStatus(UserStatus.ACTIVE);
        }
        user.setOrganizationId(organizationId);
        user.setEmailVerified(true);

        return userRepository.save(user);
    }

    public AuthResponse login(LoginRequest req) {
        User user = userRepository.findByEmail(req.getEmail() != null ? req.getEmail().trim().toLowerCase() : "")
                .orElseThrow(() -> new IllegalArgumentException("Invalid email or password."));

        if (!passwordEncoder.matches(req.getPassword(), user.getPasswordHash())) {
            throw new IllegalArgumentException("Invalid email or password.");
        }

        if (user.getStatus() == UserStatus.PENDING) {
            throw new IllegalArgumentException("Your organization registration is pending Organization Admin approval. Please wait for official approval.");
        }

        if (user.getStatus() == UserStatus.REJECTED) {
            throw new IllegalArgumentException("Your organization application was rejected by Organization Admin.");
        }

        if (user.getStatus() == UserStatus.SUSPENDED) {
            throw new IllegalStateException("Your account has been SUSPENDED by administration. Please contact support.");
        }

        if (user.getStatus() != UserStatus.ACTIVE) {
            throw new IllegalArgumentException("Your account is not active. Current status: " + user.getStatus());
        }

        String jwt = tokenProvider.generateToken(user.getEmail(), user.getId(), user.getRole().name(), user.getStatus().name());

        return AuthResponse.builder()
                .token(jwt)
                .role(user.getRole())
                .userId(user.getId())
                .email(user.getEmail())
                .message("Login successful!")
                .build();
    }

    @Transactional
    public User updateUserStatusAndRole(String email, Long userId, String statusStr, String roleStr) {
        User user = null;
        if (userId != null) {
            user = userRepository.findById(userId).orElse(null);
        }
        if (user == null && email != null && !email.isBlank()) {
            user = userRepository.findByEmail(email.trim().toLowerCase()).orElse(null);
        }
        if (user == null) {
            throw new IllegalArgumentException("User account not found in auth-service for ID: " + userId + " or Email: " + email);
        }

        String oldRole = user.getRole() != null ? user.getRole().name() : "NULL";
        String oldStatus = user.getStatus() != null ? user.getStatus().name() : "NULL";

        if (statusStr != null && !statusStr.isBlank()) {
            try {
                user.setStatus(UserStatus.valueOf(statusStr.toUpperCase().trim()));
            } catch (Exception e) {
                throw new IllegalArgumentException("Invalid UserStatus enum value: " + statusStr);
            }
        }

        if (roleStr != null && !roleStr.isBlank()) {
            try {
                user.setRole(Role.valueOf(roleStr.toUpperCase().trim()));
            } catch (Exception e) {
                throw new IllegalArgumentException("Invalid Role enum value: " + roleStr);
            }
        }

        User updated = userRepository.save(user);

        System.out.println(String.format(
                "[AUTH-SYNC-SUCCESS] Organization Approval Sync | UserID: %d | Email: %s | OldState: [Role: %s, Status: %s] -> NewState: [Role: %s, Status: %s]",
                updated.getId(), updated.getEmail(), oldRole, oldStatus, updated.getRole(), updated.getStatus()
        ));

        return updated;
    }
}
