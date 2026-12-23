package com.eden.scholarship.modules.notification.controller;

import com.eden.scholarship.modules.notification.entity.Notification;
import com.eden.scholarship.modules.notification.service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * User-facing notification endpoints: list, filter by category, unread count,
 * mark read, mark all read. All data comes from the persistent notifications table.
 */
@RestController
@RequestMapping("/api/notifications")
@CrossOrigin(origins = "*")
public class NotificationController {

    @Autowired
    private NotificationService notificationService;

    /** List the caller's notifications (direct + org-wide), optionally filtered. */
    @GetMapping
    public ResponseEntity<List<Notification>> getNotifications(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @RequestParam(required = false) String category,
            @RequestParam(required = false, defaultValue = "false") boolean unreadOnly) {

        String email = currentEmail();
        if (email == null) {
            return ResponseEntity.status(401).build();
        }
        Long orgId = notificationService.resolveOrganizationId(email, authHeader);
        return ResponseEntity.ok(notificationService.getNotificationsForUser(email, orgId, category, unreadOnly));
    }

    @GetMapping("/unread-count")
    public ResponseEntity<Map<String, Long>> unreadCount(
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        String email = currentEmail();
        if (email == null) {
            return ResponseEntity.status(401).build();
        }
        Long orgId = notificationService.resolveOrganizationId(email, authHeader);
        return ResponseEntity.ok(Map.of("count", notificationService.countUnread(email, orgId)));
    }

    @PutMapping("/{id}/read")
    public ResponseEntity<Notification> markRead(@PathVariable Long id,
                                                 @RequestHeader(value = "Authorization", required = false) String authHeader) {
        String email = currentEmail();
        if (email == null) {
            return ResponseEntity.status(401).build();
        }
        Long orgId = notificationService.resolveOrganizationId(email, authHeader);
        return ResponseEntity.ok(notificationService.markRead(id, email, orgId));
    }

    @PutMapping("/read-all")
    public ResponseEntity<Map<String, Object>> markAllRead(
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        String email = currentEmail();
        if (email == null) {
            return ResponseEntity.status(401).build();
        }
        Long orgId = notificationService.resolveOrganizationId(email, authHeader);
        int updated = notificationService.markAllRead(email, orgId);
        return ResponseEntity.ok(Map.of("updated", updated));
    }

    // ---- Email endpoints (pre-existing behavior, preserved) ----

    @PostMapping("/email/otp")
    public ResponseEntity<Map<String, String>> sendOtpEmail(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        String otp = body.get("otpCode") != null ? body.get("otpCode") : body.get("otp");
        String purpose = body.getOrDefault("purpose", "Authentication");

        if (otp == null || otp.isBlank() || "null".equalsIgnoreCase(otp)) {
            otp = String.format("%06d", (int) (Math.random() * 900000) + 100000);
        }

        emailService.sendOtpEmail(email, otp, purpose);
        return ResponseEntity.ok(Map.of("message", "OTP email notification queued successfully"));
    }

    @PostMapping({"/email", "/email/send"})
    public ResponseEntity<Map<String, String>> sendGenericEmail(@RequestBody Map<String, String> body) {
        String to = body.get("to") != null ? body.get("to") : body.get("recipient");
        String subject = body.get("subject") != null ? body.get("subject") : "Notification";
        String text = body.get("body") != null ? body.get("body") : body.get("text");

        if (text == null) text = "No content provided.";
        emailService.sendEmail(to, subject, text);
        return ResponseEntity.ok(Map.of("message", "Email notification sent successfully"));
    }

    @Autowired
    private com.eden.scholarship.modules.notification.service.EmailService emailService;

    private String currentEmail() {
        org.springframework.security.core.Authentication auth =
                org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        return auth != null ? auth.getName() : null;
    }
}
