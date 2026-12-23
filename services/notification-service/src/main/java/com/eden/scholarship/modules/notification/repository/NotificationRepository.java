package com.eden.scholarship.modules.notification.repository;

import com.eden.scholarship.modules.notification.entity.Notification;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {

    /** Notifications addressed to a user directly. */
    List<Notification> findByRecipientEmailOrderByCreatedAtDesc(String recipientEmail);

    /** User's notifications: direct + organization-wide. */
    @Query("SELECT n FROM Notification n WHERE n.recipientEmail = :email " +
           "OR (n.recipientEmail IS NULL AND n.organizationId = :organizationId) " +
           "ORDER BY n.createdAt DESC")
    List<Notification> findForUser(@Param("email") String email, @Param("organizationId") Long organizationId);

    @Query("SELECT n FROM Notification n WHERE (n.recipientEmail = :email " +
           "OR (n.recipientEmail IS NULL AND n.organizationId = :organizationId)) " +
           "AND (:category IS NULL OR n.category = :category) " +
           "AND (:unreadOnly = false OR n.isRead = false) " +
           "ORDER BY n.createdAt DESC")
    List<Notification> findForUserFiltered(@Param("email") String email,
                                           @Param("organizationId") Long organizationId,
                                           @Param("category") String category,
                                           @Param("unreadOnly") boolean unreadOnly);

    @Query("SELECT COUNT(n) FROM Notification n WHERE (n.recipientEmail = :email " +
           "OR (n.recipientEmail IS NULL AND n.organizationId = :organizationId)) " +
           "AND n.isRead = false")
    long countUnreadForUser(@Param("email") String email, @Param("organizationId") Long organizationId);

    Optional<Notification> findByIdAndRecipientEmail(Long id, String recipientEmail);

    Page<Notification> findByOrganizationIdOrderByCreatedAtDesc(Long organizationId, Pageable pageable);

    List<Notification> findByOrganizationIdAndRecipientEmailIsNullOrderByCreatedAtDesc(Long organizationId);
}
