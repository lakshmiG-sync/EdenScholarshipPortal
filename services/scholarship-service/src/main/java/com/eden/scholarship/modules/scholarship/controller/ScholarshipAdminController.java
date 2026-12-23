package com.eden.scholarship.modules.scholarship.controller;

import com.eden.scholarship.modules.scholarship.dto.ScholarshipDTO;
import com.eden.scholarship.modules.scholarship.service.ScholarshipService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/scholarships")
@CrossOrigin(origins = "*")
@PreAuthorize("hasRole('SUPER_ADMIN') or hasRole('SCHOLARSHIP_ADMIN')")
public class ScholarshipAdminController {

    @Autowired
    private ScholarshipService scholarshipService;

    @GetMapping
    public ResponseEntity<List<ScholarshipDTO>> getAllScholarships() {
        return ResponseEntity.ok(scholarshipService.getAllScholarshipsForAdmin());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ScholarshipDTO> getScholarshipById(@PathVariable Long id) {
        return ResponseEntity.ok(scholarshipService.getScholarshipByIdForAdmin(id));
    }

    @PostMapping("/{id}/approve")
    public ResponseEntity<ScholarshipDTO> approveScholarship(@PathVariable Long id, Principal principal) {
        return ResponseEntity.ok(scholarshipService.approveScholarshipByAdmin(id, principal.getName()));
    }

    @PostMapping("/{id}/reject")
    public ResponseEntity<ScholarshipDTO> rejectScholarship(@PathVariable Long id, @RequestBody Map<String, String> body, Principal principal) {
        String reason = body.get("reason");
        return ResponseEntity.ok(scholarshipService.rejectScholarshipByAdmin(id, reason, principal.getName()));
    }

    @PostMapping("/{id}/publish")
    public ResponseEntity<ScholarshipDTO> publishScholarship(@PathVariable Long id, Principal principal) {
        return ResponseEntity.ok(scholarshipService.publishScholarshipByAdmin(id, principal.getName()));
    }

    @PostMapping("/{id}/close")
    public ResponseEntity<ScholarshipDTO> closeScholarship(@PathVariable Long id, Principal principal) {
        return ResponseEntity.ok(scholarshipService.closeScholarshipByAdmin(id, principal.getName()));
    }
}
