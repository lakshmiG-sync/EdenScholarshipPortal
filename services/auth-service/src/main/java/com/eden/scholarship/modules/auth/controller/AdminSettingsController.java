package com.eden.scholarship.modules.auth.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/settings")
@CrossOrigin(origins = "*")
public class AdminSettingsController {

    @GetMapping
    public ResponseEntity<Map<String, Object>> getSystemSettings() {
        return ResponseEntity.ok(Map.of(
                "siteName", "Eden Scholarship Platform",
                "maintenanceMode", false,
                "allowRegistration", true,
                "emailNotificationsEnabled", true,
                "autoVerificationThreshold", 85
        ));
    }

    @PutMapping
    public ResponseEntity<Map<String, Object>> updateSystemSettings(@RequestBody Map<String, Object> settingsData) {
        return ResponseEntity.ok(settingsData);
    }

    @GetMapping("/audit")
    public ResponseEntity<List<Map<String, Object>>> getSettingsAuditHistory() {
        return ResponseEntity.ok(List.of());
    }
}
