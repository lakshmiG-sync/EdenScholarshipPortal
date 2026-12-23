package com.eden.scholarship.modules.notification.service;

import com.eden.scholarship.modules.notification.entity.Notification;
import com.eden.scholarship.modules.notification.repository.NotificationRepository;
import com.eden.scholarship.security.JwtTokenProvider;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * Persistent notification service. Every notification is written to the database —
 * in-app delivery is durable and survives restarts; email dispatch is best-effort.
 */
@Service
public class NotificationService {

    private static final Logger log = LoggerFactory.getLogger(NotificationService.class);

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private EmailService emailService;

    @Autowired
    private JwtTokenProvider jwtTokenProvider;

    /**
     * Resolve the caller's organization tenant from their bearer token.
     */
    public Long resolveOrganizationId(String email, String bearerToken) {
        if (bearerToken != null && bearerToken.startsWith("Bearer ")) {
            try {
                return jwtTokenProvider.getOrganizationIdFromToken(bearerToken.substring(7));
            } catch (Exception e) {
                log.debug("Could not read organizationId claim for {}: {}", email, e.getMessage());
            }
        }
        return null;
    }

    /** All notifications visible to a user (direct + org-wide), optionally filtered. */
    public List<Notification> getNotificationsForUser(String email, Long organizationId, String category, boolean unreadOnly) {
        return notificationRepository.findForUserFiltered(email, organizationId, category, unreadOnly);
    }

    public long countUnread(String email, Long organizationId) {
        return notificationRepository.countUnreadForUser(email, organizationId);
    }

    /** Create and persist a notification. Never throws on email failure. */
    @Transactional
    public Notification create(Notification notification) {
        if (notification.getCategory() == null || notification.getCategory().isBlank()) {
            notification.setCategory("SYSTEM");
        }
        if (notification.getSeverity() == null || notification.getSeverity().isBlank()) {
            notification.setSeverity("INFO");
        }
        if (notification.getIsRead() == null) {
            notification.setIsRead(false);
        }
        Notification saved = notificationRepository.save(notification);
        log.info("Persisted notification id={} category={} recipient={} orgId={}",
                saved.getId(), saved.getCategory(), saved.getRecipientEmail(), saved.getOrganizationId());

        // Best-effort email dispatch for direct (user-addressed) notifications.
        if (saved.getRecipientEmail() != null && !saved.getRecipientEmail().isBlank()) {
            try {
                String body = (saved.getMessage() != null ? saved.getMessage() : "") +
                        (saved.getLink() != null ? "\n\nOpen in portal: " + saved.getLink() : "");
                emailService.sendEmail(saved.getRecipientEmail(), saved.getTitle(), body);
            } catch (Exception e) {
                log.warn("Email dispatch skipped for notification id={}: {}", saved.getId(), e.getMessage());
            }
        }
        return saved;
    }

    /** Convenience factory for service-to-service notifications. */
    @Transactional
    public Notification notifyUser(String recipientEmail, Long organizationId, String category,
                                   String title, String message, String link, String severity) {
        return create(Notification.builder()
                .recipientEmail(recipientEmail)
                .organizationId(organizationId)
                .category(category)
                .title(title)
                .message(message)
                .link(link)
                .severity(severity)
                .build());
    }

    /** Mark one notification read; enforces ownership/tenant access. */
    @Transactional
    public Notification markRead(Long id, String email, Long organizationId) {
        Notification n = notificationRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Notification not found: " + id));
        boolean owned = (n.getRecipientEmail() != null && n.getRecipientEmail().equalsIgnoreCase(email))
                || (n.getRecipientEmail() == null && n.getOrganizationId() != null && n.getOrganizationId().equals(organizationId));
        if (!owned) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not your notification");
        }
        if (!Boolean.TRUE.equals(n.getIsRead())) {
            n.setIsRead(true);
            n.setReadAt(LocalDateTime.now());
            n = notificationRepository.save(n);
        }
        return n;
    }

    /** Mark all of a user's visible notifications read. Returns the number updated. */
    @Transactional
    public int markAllRead(String email, Long organizationId) {
        List<Notification> unread = notificationRepository.findForUserFiltered(email, organizationId, null, true);
        for (Notification n : unread) {
            n.setIsRead(true);
            n.setReadAt(LocalDateTime.now());
        }
        notificationRepository.saveAll(unread);
        return unread.size();
    }

    /**
     * Internal dispatch endpoint payload support: accept a map from other services.
     */
    @Transactional
    public Notification createFromMap(Map<String, Object> body) {
        Notification n = Notification.builder()
                .recipientEmail(str(body.get("recipientEmail")))
                .organizationId(body.get("organizationId") instanceof Number num ? num.longValue() : null)
                .category(str(body.get("category")))
                .title(str(body.get("title")))
                .message(str(body.get("message")))
                .link(str(body.get("link")))
                .severity(str(body.get("severity")))
                .build();
        if (n.getTitle() == null || n.getTitle().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "title is required");
        }
        return create(n);
    }

    private String str(Object o) {
        return o != null ? o.toString() : null;
    }
}
