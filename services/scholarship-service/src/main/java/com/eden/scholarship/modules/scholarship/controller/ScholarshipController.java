package com.eden.scholarship.modules.scholarship.controller;

import com.eden.scholarship.modules.scholarship.dto.ScholarshipDTO;
import com.eden.scholarship.modules.scholarship.dto.ScholarshipRequestDTO;
import com.eden.scholarship.modules.scholarship.service.ScholarshipService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class ScholarshipController {

    @Autowired
    private ScholarshipService scholarshipService;

    // Public / Student endpoints
    @GetMapping("/scholarships")
    public ResponseEntity<List<ScholarshipDTO>> getPublishedScholarships() {
        return ResponseEntity.ok(scholarshipService.getPublishedScholarshipsForStudent());
    }

    @GetMapping("/scholarships/{id}")
    public ResponseEntity<ScholarshipDTO> getScholarshipById(@PathVariable Long id) {
        return ResponseEntity.ok(scholarshipService.getPublishedScholarshipByIdForStudent(id));
    }

    // Organization Owner endpoints (org-scoped)
    @GetMapping("/organizations/scholarships")
    @PreAuthorize("hasAnyRole('ORGANIZATION_OWNER','VERIFIER','TRANSACTION_MANAGER')")
    public ResponseEntity<List<ScholarshipDTO>> getOrganizationScholarships(Principal principal) {
        return ResponseEntity.ok(scholarshipService.getScholarshipsForOrganization(principal.getName()));
    }

    @PostMapping("/organizations/scholarships")
    @PreAuthorize("hasRole('ORGANIZATION_OWNER')")
    public ResponseEntity<ScholarshipDTO> createScholarship(Principal principal, @Valid @RequestBody ScholarshipRequestDTO dto) {
        return new ResponseEntity<>(scholarshipService.createScholarshipForOrganization(principal.getName(), dto), HttpStatus.CREATED);
    }

    @PutMapping("/organizations/scholarships/{id}")
    @PreAuthorize("hasRole('ORGANIZATION_OWNER')")
    public ResponseEntity<ScholarshipDTO> updateScholarship(Principal principal, @PathVariable Long id, @Valid @RequestBody ScholarshipRequestDTO dto) {
        return ResponseEntity.ok(scholarshipService.updateScholarshipForOrganization(principal.getName(), id, dto));
    }

    @PostMapping("/organizations/scholarships/{id}/submit")
    @PreAuthorize("hasRole('ORGANIZATION_OWNER')")
    public ResponseEntity<ScholarshipDTO> submitScholarship(Principal principal, @PathVariable Long id) {
        return ResponseEntity.ok(scholarshipService.submitScholarshipForOrganization(principal.getName(), id));
    }

    @DeleteMapping("/organizations/scholarships/{id}")
    @PreAuthorize("hasRole('ORGANIZATION_OWNER')")
    public ResponseEntity<Void> deleteScholarship(Principal principal, @PathVariable Long id) {
        scholarshipService.deleteScholarshipForOrganization(principal.getName(), id);
        return ResponseEntity.noContent().build();
    }
}
