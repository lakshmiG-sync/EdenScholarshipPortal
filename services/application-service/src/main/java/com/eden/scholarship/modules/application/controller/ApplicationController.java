package com.eden.scholarship.modules.application.controller;

import com.eden.scholarship.dto.ScholarshipApplicationDTO;
import com.eden.scholarship.modules.application.service.ApplicationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class ApplicationController {

    @Autowired
    private ApplicationService applicationService;

    // Student endpoints
    @PostMapping("/student/applications")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ScholarshipApplicationDTO> apply(Principal principal, @RequestBody Map<String, Long> body) {
        Long scholarshipId = body.get("scholarshipId");
        return new ResponseEntity<>(applicationService.applyForScholarship(principal.getName(), scholarshipId), HttpStatus.CREATED);
    }

    @GetMapping("/student/applications")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<List<ScholarshipApplicationDTO>> getMyApplications(Principal principal) {
        return ResponseEntity.ok(applicationService.getStudentApplications(principal.getName()));
    }

    // Application lifecycle / Admin endpoints
    @GetMapping("/applications/{id}")
    public ResponseEntity<ScholarshipApplicationDTO> getById(@PathVariable Long id) {
        return ResponseEntity.ok(applicationService.getApplicationById(id));
    }

    @PutMapping("/applications/{id}/status")
    public ResponseEntity<ScholarshipApplicationDTO> updateStatus(
            @PathVariable Long id,
            @RequestParam String status,
            @RequestParam(required = false) String remarks) {
        return ResponseEntity.ok(applicationService.updateApplicationStatus(id, status, remarks));
    }

    @GetMapping("/admin/applications")
    @PreAuthorize("hasRole('SUPER_ADMIN') or hasRole('SCHOLARSHIP_ADMIN')")
    public ResponseEntity<List<ScholarshipApplicationDTO>> getAllApplications() {
        return ResponseEntity.ok(applicationService.getAllApplicationsForAdmin());
    }

    // Internal inter-service endpoints live exclusively in ApplicationInternalController
    // (GET /api/applications/internal/** ) — do not duplicate them here.
}
