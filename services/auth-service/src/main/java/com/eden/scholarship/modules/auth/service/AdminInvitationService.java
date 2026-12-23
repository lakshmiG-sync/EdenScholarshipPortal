package com.eden.scholarship.modules.auth.service;

import com.eden.scholarship.client.NotificationClient;
import com.eden.scholarship.enums.InvitationStatus;
import com.eden.scholarship.enums.Role;
import com.eden.scholarship.enums.UserStatus;
import com.eden.scholarship.exception.ResourceNotFoundException;
import com.eden.scholarship.modules.auth.dto.*;
import com.eden.scholarship.modules.auth.entity.AdminInvitation;
import com.eden.scholarship.modules.auth.entity.User;
import com.eden.scholarship.modules.auth.repository.AdminInvitationRepository;
import com.eden.scholarship.modules.auth.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class AdminInvitationService {

    private static final Logger log = LoggerFactory.getLogger(AdminInvitationService.class);

    @Autowired
    private AdminInvitationRepository invitationRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private NotificationClient notificationClient;

    @Transactional
    public AdminInvitation sendInvitation(CreateInvitationRequest request) {
        String token = UUID.randomUUID().toString();
        Role role = parseRole(request.getRole());

        AdminInvitation invitation = AdminInvitation.builder()
                .invitedName(request.getName().trim())
                .invitedEmail(request.getEmail().toLowerCase().trim())
                .email(request.getEmail().toLowerCase().trim())
                .invitedRole(role)
                .organizationId(request.getOrganizationId())
                .token(token)
                .status(InvitationStatus.PENDING)
                .createdAt(LocalDateTime.now())
                .expiresAt(LocalDateTime.now().plusHours(72))
                .resendCount(0)
                .build();

        AdminInvitation saved = invitationRepository.save(invitation);

        // Dispatch invitation email via notification-service
        notificationClient.sendAdminInvitationEmail(
                saved.getInvitedEmail(),
                saved.getInvitedName(),
                saved.getInvitedRole().name(),
                saved.getToken()
        );

        return saved;
    }

    @Transactional(readOnly = true)
    public AdminInvitation validateToken(String token) {
        AdminInvitation invitation = invitationRepository.findByToken(token)
                .orElseThrow(() -> new ResourceNotFoundException("Invalid or expired invitation token."));

        if (invitation.getExpiresAt() != null && LocalDateTime.now().isAfter(invitation.getExpiresAt())) {
            invitation.setStatus(InvitationStatus.EXPIRED);
            invitationRepository.save(invitation);
            throw new IllegalArgumentException("Invitation token has expired.");
        }

        return invitation;
    }

    @Transactional
    public User acceptInvitation(String token, String newPassword) {
        AdminInvitation invitation = validateToken(token);

        User user = User.builder()
                .email(invitation.getInvitedEmail())
                .passwordHash(passwordEncoder.encode(newPassword))
                .role(invitation.getInvitedRole())
                .status(UserStatus.ACTIVE)
                .organizationId(invitation.getOrganizationId())
                .createdAt(LocalDateTime.now())
                .build();

        User savedUser = userRepository.save(user);

        invitation.setStatus(InvitationStatus.ACCEPTED);
        invitation.setAccepted(true);
        invitation.setAcceptedAt(LocalDateTime.now());
        invitationRepository.save(invitation);

        return savedUser;
    }

    @Transactional
    public AdminInvitation resendInvitation(Long id) {
        AdminInvitation invitation = invitationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Invitation not found with ID: " + id));

        invitation.setResendCount((invitation.getResendCount() != null ? invitation.getResendCount() : 0) + 1);
        invitation.setLastSentAt(LocalDateTime.now());
        invitation.setExpiresAt(LocalDateTime.now().plusHours(72));
        invitation.setLastActivityType("Invitation Resent");
        invitation.setLastActivityAt(LocalDateTime.now());

        AdminInvitation saved = invitationRepository.save(invitation);

        // Re-send invitation email
        notificationClient.sendAdminInvitationEmail(
                saved.getInvitedEmail(),
                saved.getInvitedName(),
                saved.getInvitedRole().name(),
                saved.getToken()
        );

        return saved;
    }

    @Transactional
    public void cancelInvitation(Long id) {
        AdminInvitation invitation = invitationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Invitation not found with ID: " + id));

        invitation.setStatus(InvitationStatus.CANCELLED);
        invitation.setCancelledAt(LocalDateTime.now());
        invitation.setLastActivityType("Invitation Cancelled");
        invitation.setLastActivityAt(LocalDateTime.now());

        invitationRepository.save(invitation);
    }

    @Transactional(readOnly = true)
    public AdminInvitation getInvitationById(Long id) {
        return invitationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Invitation not found with ID: " + id));
    }

    @Transactional(readOnly = true)
    public List<AdminInvitation> getAllInvitations() {
        return invitationRepository.findAllByOrderByCreatedAtDesc();
    }

    @Transactional(readOnly = true)
    public InvitationSummaryDTO getInvitationSummary() {
        long total = invitationRepository.count();
        long pending = invitationRepository.countByStatus(InvitationStatus.PENDING);
        long accepted = invitationRepository.countByStatus(InvitationStatus.ACCEPTED);
        long expired = invitationRepository.countByStatus(InvitationStatus.EXPIRED);
        long cancelled = invitationRepository.countByStatus(InvitationStatus.CANCELLED);

        return InvitationSummaryDTO.builder()
                .totalAdmins(total)
                .activeAdmins(accepted)
                .pendingInvitations(pending)
                .acceptedInvitations(accepted)
                .expiredInvitations(expired)
                .cancelledInvitations(cancelled)
                .build();
    }

    private Role parseRole(String rawRole) {
        if (rawRole == null || rawRole.isBlank()) {
            return Role.SUPER_ADMIN;
        }
        String cleaned = rawRole.trim().toUpperCase()
                .replace(" ", "_")
                .replace("ROLE_", "");
        for (Role r : Role.values()) {
            if (r.name().equalsIgnoreCase(cleaned)) {
                return r;
            }
        }
        if (cleaned.contains("ORGANIZATION")) return Role.ORGANIZATION_ADMIN;
        if (cleaned.contains("STUDENT")) return Role.STUDENT_ADMIN;
        if (cleaned.contains("OWNER")) return Role.ORGANIZATION_OWNER;
        if (cleaned.contains("VERIFIER")) return Role.VERIFIER;
        if (cleaned.contains("TRANSACTION")) return Role.TRANSACTION_MANAGER;
        return Role.SUPER_ADMIN;
    }
}
