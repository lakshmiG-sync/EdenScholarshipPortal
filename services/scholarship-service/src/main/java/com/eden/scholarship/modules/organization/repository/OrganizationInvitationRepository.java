package com.eden.scholarship.modules.organization.repository;

import com.eden.scholarship.enums.InvitationStatus;
import com.eden.scholarship.modules.organization.entity.OrganizationInvitation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface OrganizationInvitationRepository extends JpaRepository<OrganizationInvitation, Long> {

    Optional<OrganizationInvitation> findByInvitationToken(String token);

    List<OrganizationInvitation> findByOrganizationId(Long organizationId);

    List<OrganizationInvitation> findByOrganizationIdOrderByCreatedAtDesc(Long organizationId);

    List<OrganizationInvitation> findByInvitedEmailAndStatus(String invitedEmail, InvitationStatus status);

    boolean existsByOrganizationIdAndInvitedEmailAndStatus(Long organizationId, String invitedEmail, InvitationStatus status);

    long countByOrganizationIdAndStatus(Long organizationId, InvitationStatus status);
}
