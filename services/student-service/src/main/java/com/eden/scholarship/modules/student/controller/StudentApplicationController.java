package com.eden.scholarship.modules.student.controller;

import com.eden.scholarship.client.ApplicationClient;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Student applications proxy. Applications are owned by application-service;
 * every listing is resolved from the caller's real student profile — no fixtures.
 */
@RestController
@RequestMapping({"/api/student/applications", "/api/students/applications"})
@CrossOrigin(origins = "*")
public class StudentApplicationController {

    @Autowired
    private ApplicationClient applicationClient;

    @Autowired
    private com.eden.scholarship.modules.student.service.StudentService studentService;

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getMyApplications(Principal principal) {
        Long studentId = studentService.getProfileEntityByEmail(principal.getName()).getId();
        return ResponseEntity.ok(applicationClient.getApplicationsByStudent(studentId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> getApplicationById(@PathVariable Long id) {
        Map<String, Object> app = applicationClient.getApplication(id);
        if (app == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(app);
    }

    @PostMapping("/{id}/withdraw")
    public ResponseEntity<Map<String, Object>> withdrawApplication(@PathVariable Long id, Principal principal) {
        // Withdrawal delegates to application-service status update; enforce ownership first.
        Long studentId = studentService.getProfileEntityByEmail(principal.getName()).getId();
        Map<String, Object> app = applicationClient.getApplication(id);
        if (app == null) {
            return ResponseEntity.notFound().build();
        }
        if (app.get("studentId") instanceof Number n && n.longValue() != studentId) {
            return ResponseEntity.status(403).body(Map.of("message", "You can only withdraw your own applications."));
        }
        Map<String, Object> result = applicationClient.updateApplicationStatus(id, "WITHDRAWN",
                "Withdrawn by student request");
        if (result == null) {
            return ResponseEntity.status(502).body(Map.of("message", "Application service unavailable."));
        }
        return ResponseEntity.ok(Map.of("message", "Application #" + id + " withdrawn successfully."));
    }
}
