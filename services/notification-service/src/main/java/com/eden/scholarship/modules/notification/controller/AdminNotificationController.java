package com.eden.scholarship.modules.notification.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "*")
public class AdminNotificationController {

    @GetMapping("/notifications/stats")
    public ResponseEntity<Map<String, Object>> getNotificationStats() {
        return ResponseEntity.ok(Map.of(
                "totalSent", 0,
                "emailDelivered", 0,
                "pendingDelivery", 0,
                "failedDelivery", 0
        ));
    }

    @GetMapping("/notifications")
    public ResponseEntity<List<Map<String, Object>>> getNotifications() {
        return ResponseEntity.ok(List.of());
    }

    @GetMapping("/notifications/history")
    public ResponseEntity<List<Map<String, Object>>> getNotificationHistory() {
        return ResponseEntity.ok(List.of());
    }

    @GetMapping("/notifications/{id}")
    public ResponseEntity<Map<String, Object>> getNotificationById(@PathVariable Long id) {
        return ResponseEntity.ok(Map.of("id", id, "status", "SENT"));
    }

    @PostMapping("/announcements")
    public ResponseEntity<Map<String, String>> createAnnouncement(@RequestBody Map<String, Object> announcementData) {
        return ResponseEntity.ok(Map.of("message", "Announcement broadcast scheduled successfully!"));
    }
}
