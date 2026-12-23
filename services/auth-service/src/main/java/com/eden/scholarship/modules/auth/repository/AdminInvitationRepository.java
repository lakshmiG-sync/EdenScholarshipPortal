package com.eden.scholarship.modules.auth.repository;

import com.eden.scholarship.modules.auth.entity.AdminInvitation;
import com.eden.scholarship.enums.InvitationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AdminInvitationRepository extends JpaRepository<AdminInvitation, Long> {

    Optional<AdminInvitation> findByToken(String token);

    List<AdminInvitation> findByInvitedEmailAndStatus(String invitedEmail, InvitationStatus status);

    List<AdminInvitation> findByInvitedEmail(String invitedEmail);

    List<AdminInvitation> findAllByOrderByCreatedAtDesc();

    List<AdminInvitation> findByStatus(InvitationStatus status);

    long countByStatus(InvitationStatus status);
}
