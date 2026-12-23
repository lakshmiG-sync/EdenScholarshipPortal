package com.eden.scholarship.modules.scholarship.controller;

import com.eden.scholarship.enums.ScholarshipStatus;
import com.eden.scholarship.modules.scholarship.dto.ScholarshipDTO;
import com.eden.scholarship.modules.scholarship.repository.ScholarshipRepository;
import com.eden.scholarship.modules.scholarship.service.ScholarshipService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@CrossOrigin(origins = "*")
public class ScholarshipInternalController {

    @Autowired
    private ScholarshipRepository scholarshipRepository;

    @Autowired
    private ScholarshipService scholarshipService;

    @GetMapping("/api/scholarships/internal/{id}")
    public ResponseEntity<ScholarshipDTO> getScholarshipInternal(@PathVariable("id") Long id) {
        return scholarshipRepository.findById(id)
                .map(s -> ResponseEntity.ok(scholarshipService.mapToDTO(s)))
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/api/scholarships/internal")
    public ResponseEntity<List<ScholarshipDTO>> getPublishedScholarshipsInternal() {
        List<ScholarshipDTO> list = scholarshipRepository.findByStatus(ScholarshipStatus.PUBLISHED)
                .stream().map(scholarshipService::mapToDTO).collect(Collectors.toList());
        return ResponseEntity.ok(list);
    }

    /** Real eligibility evaluation for one student + scholarship. */
    @GetMapping("/api/scholarships/internal/{id}/eligibility")
    public ResponseEntity<?> evaluateEligibilityInternal(@PathVariable("id") Long id,
                                                         @RequestParam("studentId") Long studentId) {
        return scholarshipRepository.findById(id)
                .<ResponseEntity<?>>map(s -> ResponseEntity.ok(scholarshipService.evaluateEligibilityForStudent(studentId, s)))
                .orElse(ResponseEntity.notFound().build());
    }
}
