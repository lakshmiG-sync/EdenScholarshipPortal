package com.eden.scholarship.modules.notification.controller;

import com.eden.scholarship.modules.notification.entity.Notification;
import com.eden.scholarship.modules.notification.service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * Internal service-to-service endpoints. Other microservices (auth, verification,
 * scholarship, application, student) call these to persist notifications for users
 * or entire organizations. Not intended for direct frontend use.
 */
@RestController
@RequestMapping("/api/notifications/internal")
@CrossOrigin(origins = "*")
public class NotificationInternalController {

    @Autowired
    private NotificationService notificationService;

    /** Persist a notification on behalf of any user or organization. */
    @PostMapping
    public ResponseEntity<Notification> create(@RequestBody Map<String, Object> body) {
        return ResponseEntity.ok(notificationService.createFromMap(body));
    }

    /** Organization-wide notice visible to all members. */
    @PostMapping("/organization/{organizationId}")
    public ResponseEntity<Notification> createForOrganization(@PathVariable Long organizationId,
                                                              @RequestBody Map<String, Object> body) {
        body.put("organizationId", organizationId);
        body.putIfAbsent("recipientEmail", null);
        return ResponseEntity.ok(notificationService.createFromMap(body));
    }

    /** Recent org-wide notices (admin dashboards). */
    @GetMapping("/organization/{organizationId}")
    public ResponseEntity<List<Notification>> getForOrganization(@PathVariable Long organizationId) {
        return ResponseEntity.ok(notificationService.getNotificationsForUser(null, organizationId, null, false));
    }
}
