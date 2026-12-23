package com.eden.scholarship.modules.organization.service;

import com.eden.scholarship.enums.InvitationStatus;
import com.eden.scholarship.enums.OrganizationMemberRole;
import com.eden.scholarship.exception.ResourceNotFoundException;
import com.eden.scholarship.modules.organization.dto.*;
import com.eden.scholarship.modules.organization.entity.Organization;
import com.eden.scholarship.modules.organization.entity.OrganizationInvitation;
import com.eden.scholarship.modules.organization.entity.OrganizationMember;
import com.eden.scholarship.modules.organization.repository.OrganizationInvitationRepository;
import com.eden.scholarship.modules.organization.repository.OrganizationMemberRepository;
import com.eden.scholarship.modules.organization.repository.OrganizationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Organization member & invitation management. Replaces CommitteeMemberService.
 * All member lists, counts and invitations are scoped to the caller's organization.
 */
@Service
public class OrganizationMemberService {

    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    @Autowired
    private OrganizationMemberRepository organizationMemberRepository;

    @Autowired
    private OrganizationInvitationRepository organizationInvitationRepository;

    @Autowired
    private OrganizationRepository organizationRepository;

    @Value("${services.auth-service.url:http://localhost:8081}")
    private String authServiceUrl;

    private final RestTemplate restTemplate = new RestTemplate();

    /**
     * Resolve the caller's ACTIVE organization membership by email.
     * Unlike the legacy committee flow, a missing membership is an error —
     * no synthetic member rows are fabricated.
     */
    @Transactional(readOnly = true)
    public OrganizationMember getActiveMembershipByEmail(String email) {
        return organizationMemberRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "No organization membership found for: " + email));
    }

    /** Resolve the caller's organization directly (used for tenant scoping). */
    @Transactional(readOnly = true)
    public Organization getOrganizationByEmail(String email) {
        return getActiveMembershipByEmail(email).getOrganization();
    }

    @Transactional(readOnly = true)
    public List<OrganizationMemberDTO> getMembers(String actorEmail) {
        OrganizationMember actor = getActiveMembershipByEmail(actorEmail);
        return getMembersOfOrganization(actor.getOrganization().getId());
    }

    @Transactional(readOnly = true)
    public List<OrganizationMemberDTO> getMembersOfOrganization(Long organizationId) {
        return organizationMemberRepository.findByOrganizationId(organizationId)
                .stream()
                .map(this::mapMemberToDTO)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public OrganizationTeamCountsDTO getMemberCounts(String actorEmail) {
        OrganizationMember actor = getActiveMembershipByEmail(actorEmail);
        Long organizationId = actor.getOrganization().getId();

        long owners = organizationMemberRepository.countByOrganizationIdAndRoleAndStatus(organizationId, OrganizationMemberRole.ORGANIZATION_OWNER, "ACTIVE");
        long verifiers = organizationMemberRepository.countByOrganizationIdAndRoleAndStatus(organizationId, OrganizationMemberRole.VERIFIER, "ACTIVE");
        long transactionManagers = organizationMemberRepository.countByOrganizationIdAndRoleAndStatus(organizationId, OrganizationMemberRole.TRANSACTION_MANAGER, "ACTIVE");
        long totalMembers = organizationMemberRepository.countByOrganizationId(organizationId);
        long pendingInvs = organizationInvitationRepository.countByOrganizationIdAndStatus(organizationId, InvitationStatus.PENDING);

        return OrganizationTeamCountsDTO.builder()
                .ownersCount(owners)
                .verifiersCount(verifiers)
                .transactionManagersCount(transactionManagers)
                .totalMembersCount(totalMembers)
                .pendingInvitationsCount(pendingInvs)
                .build();
    }

    /** Invite a member into the ACTING user's organization (tenancy enforced by resolution, not by client payload). */
    @Transactional
    public OrganizationInvitationDTO inviteMember(String actorEmail, InviteMemberRequestDTO dto) {
        if (dto.getEmail() == null || dto.getEmail().isBlank()) {
            throw new IllegalArgumentException("Invited email address cannot be empty.");
        }

        OrganizationMember actor = getActiveMembershipByEmail(actorEmail);
        if (actor.getRole() != OrganizationMemberRole.ORGANIZATION_OWNER) {
            throw new org.springframework.security.access.AccessDeniedException(
                    "Only the Organization Owner can invite members.");
        }

        String invitedEmail = dto.getEmail().trim().toLowerCase();
        Organization organization = actor.getOrganization();

        String token = UUID.randomUUID().toString();

        OrganizationInvitation invitation = OrganizationInvitation.builder()
                .organization(organization)
                .invitedEmail(invitedEmail)
                .role(dto.getRole() != null ? dto.getRole() : OrganizationMemberRole.VERIFIER)
                .invitationToken(token)
                .status(InvitationStatus.PENDING)
                .invitedByUserId(actor.getUserId())
                .expiresAt(LocalDateTime.now().plusDays(7))
                .build();

        OrganizationInvitation saved = organizationInvitationRepository.save(invitation);

        // Best-effort email dispatch via notification-service
        try {
            Map<String, Object> emailReq = new HashMap<>();
            emailReq.put("to", invitedEmail);
            emailReq.put("subject", "Organization Member Invitation - Eden Scholarship Platform");
            emailReq.put("body", "You have been invited to join " + organization.getOrganizationName()
                    + " as " + (dto.getRole() != null ? dto.getRole().name() : OrganizationMemberRole.VERIFIER)
                    + ". Accept your invitation here: http://localhost:5173/accept-invitation?token=" + token);
            restTemplate.postForLocation("http://localhost:8086/api/notifications/email", emailReq);
        } catch (Exception ignored) {
            // email delivery is best-effort; invitation is persisted regardless
        }

        return mapInvitationToDTO(saved);
    }

    @Transactional(readOnly = true)
    public OrganizationInvitationDTO verifyInvitationToken(String token) {
        OrganizationInvitation inv = organizationInvitationRepository.findByInvitationToken(token)
                .orElseThrow(() -> new ResourceNotFoundException("Invalid or expired invitation token."));
        return mapInvitationToDTO(inv);
    }

    /** Accept an organization member invitation: creates/activates the user via auth-service, then persists membership. */
    @Transactional
    public Map<String, Object> acceptInvitation(String token, String newPassword) {
        OrganizationInvitation inv = organizationInvitationRepository.findByInvitationToken(token)
                .orElseThrow(() -> new ResourceNotFoundException("Invalid or expired invitation token."));

        if (inv.getExpiresAt() != null && LocalDateTime.now().isAfter(inv.getExpiresAt())) {
            inv.setStatus(InvitationStatus.EXPIRED);
            organizationInvitationRepository.save(inv);
            throw new IllegalArgumentException("Invitation token has expired.");
        }
        if (inv.getStatus() != InvitationStatus.PENDING) {
            throw new IllegalArgumentException("Invitation is no longer pending (current status: " + inv.getStatus() + ").");
        }

        // Create/activate the user account via auth-service internal endpoint
        Map<String, Object> req = new HashMap<>();
        req.put("email", inv.getInvitedEmail());
        req.put("password", newPassword);
        req.put("role", inv.getRole().name());
        req.put("status", "ACTIVE");
        req.put("organizationId", inv.getOrganization().getId());

        Map<String, Object> userResp;
        try {
            userResp = restTemplate.postForObject(authServiceUrl + "/api/auth/internal/members/accept", req, Map.class);
        } catch (Exception e) {
            throw new IllegalStateException("Failed to activate member account with auth-service: " + e.getMessage(), e);
        }
        if (userResp == null || userResp.get("userId") == null) {
            throw new IllegalStateException("Auth-service did not return a valid member account.");
        }
        Long userId = Long.valueOf(userResp.get("userId").toString());

        if (organizationMemberRepository.existsByOrganizationIdAndUserId(inv.getOrganization().getId(), userId)) {
            throw new IllegalArgumentException("User is already a member of this organization.");
        }

        OrganizationMember member = OrganizationMember.builder()
                .organization(inv.getOrganization())
                .userId(userId)
                .role(inv.getRole())
                .status("ACTIVE")
                .verificationStatus("APPROVED")
                .isPrimaryRepresentative(false)
                .email(inv.getInvitedEmail())
                .firstName(inv.getInvitedEmail().contains("@") ? inv.getInvitedEmail().split("@")[0] : inv.getInvitedEmail())
                .lastName("")
                .joinedAt(LocalDateTime.now())
                .build();
        organizationMemberRepository.save(member);

        inv.setStatus(InvitationStatus.ACCEPTED);
        inv.setAcceptedAt(LocalDateTime.now());
        organizationInvitationRepository.save(inv);

        Map<String, Object> resp = new HashMap<>();
        resp.put("message", "Invitation accepted successfully.");
        resp.put("userId", userId);
        resp.put("email", inv.getInvitedEmail());
        resp.put("role", inv.getRole().name());
        resp.put("organizationId", inv.getOrganization().getId());
        return resp;
    }

    /** Cancel a pending invitation (owner-only, same-org enforced). */
    @Transactional
    public void cancelInvitation(Long invitationId, String actorEmail) {
        OrganizationMember actor = getActiveMembershipByEmail(actorEmail);
        if (actor.getRole() != OrganizationMemberRole.ORGANIZATION_OWNER) {
            throw new org.springframework.security.access.AccessDeniedException(
                    "Only the Organization Owner can cancel invitations.");
        }
        OrganizationInvitation inv = organizationInvitationRepository.findById(invitationId)
                .orElseThrow(() -> new ResourceNotFoundException("Invitation not found with ID: " + invitationId));
        if (inv.getOrganization() == null || !inv.getOrganization().getId().equals(actor.getOrganization().getId())) {
            throw new org.springframework.security.access.AccessDeniedException("Cross-organization invitation access denied.");
        }
        inv.setStatus(InvitationStatus.CANCELLED);
        organizationInvitationRepository.save(inv);
    }

    /** Resend a pending invitation by regenerating its token and expiry (owner-only). */
    @Transactional
    public OrganizationInvitationDTO resendInvitation(Long invitationId, String actorEmail) {
        OrganizationMember actor = getActiveMembershipByEmail(actorEmail);
        if (actor.getRole() != OrganizationMemberRole.ORGANIZATION_OWNER) {
            throw new org.springframework.security.access.AccessDeniedException(
                    "Only the Organization Owner can resend invitations.");
        }
        OrganizationInvitation inv = organizationInvitationRepository.findById(invitationId)
                .orElseThrow(() -> new ResourceNotFoundException("Invitation not found with ID: " + invitationId));
        if (inv.getOrganization() == null || !inv.getOrganization().getId().equals(actor.getOrganization().getId())) {
            throw new org.springframework.security.access.AccessDeniedException("Cross-organization invitation access denied.");
        }
        if (inv.getStatus() == InvitationStatus.ACCEPTED) {
            throw new IllegalStateException("Accepted invitations cannot be resent.");
        }
        inv.setInvitationToken(UUID.randomUUID().toString());
        inv.setExpiresAt(LocalDateTime.now().plusDays(7));
        inv.setStatus(InvitationStatus.PENDING);
        return mapInvitationToDTO(organizationInvitationRepository.save(inv));
    }

    /** Deactivate a member of the acting owner's organization. */
    @Transactional
    public OrganizationMemberDTO deactivateMember(Long memberId, String actorEmail) {
        OrganizationMember actor = getActiveMembershipByEmail(actorEmail);
        if (actor.getRole() != OrganizationMemberRole.ORGANIZATION_OWNER) {
            throw new org.springframework.security.access.AccessDeniedException(
                    "Only the Organization Owner can deactivate members.");
        }
        OrganizationMember member = organizationMemberRepository.findById(memberId)
                .orElseThrow(() -> new ResourceNotFoundException("Member not found with ID: " + memberId));
        if (member.getOrganization() == null || !member.getOrganization().getId().equals(actor.getOrganization().getId())) {
            throw new org.springframework.security.access.AccessDeniedException("Cross-organization member access denied.");
        }
        member.setStatus("SUSPENDED");
        return mapMemberToDTO(organizationMemberRepository.save(member));
    }

    private OrganizationMemberDTO mapMemberToDTO(OrganizationMember m) {
        return OrganizationMemberDTO.builder()
                .id(m.getId())
                .organizationId(m.getOrganization() != null ? m.getOrganization().getId() : null)
                .userId(m.getUserId())
                .email(m.getEmail() != null ? m.getEmail() : "N/A")
                .firstName(m.getFirstName())
                .lastName(m.getLastName())
                .designation(m.getDesignation())
                .department(m.getDepartment())
                .employeeId(m.getEmployeeId())
                .role(m.getRole())
                .status(m.getStatus())
                .verificationStatus(m.getVerificationStatus() != null ? m.getVerificationStatus() : "PENDING")
                .isPrimaryRepresentative(Boolean.TRUE.equals(m.getIsPrimaryRepresentative()))
                .joinedAtFormatted(m.getJoinedAt() != null ? m.getJoinedAt().format(DATE_FORMATTER) : "N/A")
                .build();
    }

    private OrganizationInvitationDTO mapInvitationToDTO(OrganizationInvitation inv) {
        return OrganizationInvitationDTO.builder()
                .id(inv.getId())
                .organizationId(inv.getOrganization() != null ? inv.getOrganization().getId() : null)
                .organizationName(inv.getOrganization() != null ? inv.getOrganization().getOrganizationName() : "Organization")
                .invitedEmail(inv.getInvitedEmail())
                .role(inv.getRole())
                .invitationToken(inv.getInvitationToken())
                .status(inv.getStatus())
                .invitedByEmail(inv.getInvitedByUserId() != null ? String.valueOf(inv.getInvitedByUserId()) : null)
                .expiresAtFormatted(inv.getExpiresAt() != null ? inv.getExpiresAt().format(DATE_FORMATTER) : "N/A")
                .createdAtFormatted(inv.getCreatedAt() != null ? inv.getCreatedAt().format(DATE_FORMATTER) : "N/A")
                .build();
    }
}
