package com.eden.scholarship.modules.student.controller;

import com.eden.scholarship.client.ApplicationClient;
import com.eden.scholarship.client.ScholarshipClient;
import com.eden.scholarship.modules.student.service.StudentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Student scholarship browsing. Data comes live from scholarship-service;
 * saved scholarships persist in the student database; eligibility is computed
 * by the real ScholarshipEligibilityEngine in scholarship-service.
 */
@RestController
@RequestMapping("/api/student")
@CrossOrigin(origins = "*")
public class StudentScholarshipController {

    @Autowired
    private ScholarshipClient scholarshipClient;

    @Autowired
    private ApplicationClient applicationClient;

    @Autowired
    private StudentService studentService;

    @Autowired
    private com.eden.scholarship.modules.student.repository.SavedScholarshipRepository savedScholarshipRepository;

    @GetMapping("/scholarships")
    public ResponseEntity<List<Map<String, Object>>> getPublishedScholarships() {
        return ResponseEntity.ok(scholarshipClient.getPublishedScholarships());
    }

    @GetMapping("/scholarships/eligible")
    public ResponseEntity<List<Map<String, Object>>> getEligibleScholarships(Principal principal) {
        // Identity-ready students may apply; eligibility evaluation happens in scholarship-service.
        Map<String, Object> vStatus = studentService.getVerificationStatusByEmail(principal.getName()) != null
                ? toMap(studentService.getVerificationStatusByEmail(principal.getName())) : null;
        boolean identityReady = vStatus != null && Boolean.TRUE.equals(vStatus.get("identityReadiness"));
        List<Map<String, Object>> all = scholarshipClient.getPublishedScholarships();
        if (!identityReady) {
            // Locked: students must complete identity verification before any scholarship unlocks.
            return ResponseEntity.ok(new ArrayList<>());
        }
        return ResponseEntity.ok(all);
    }

    @GetMapping("/scholarships/saved")
    public ResponseEntity<List<Map<String, Object>>> getSavedScholarships(Principal principal) {
        Long studentId = studentService.getProfileEntityByEmail(principal.getName()).getId();
        List<Long> savedIds = savedScholarshipRepository.findByStudentId(studentId).stream()
                .map(s -> s.getScholarshipId())
                .collect(Collectors.toList());
        List<Map<String, Object>> result = new ArrayList<>();
        for (Long id : savedIds) {
            Map<String, Object> s = scholarshipClient.getScholarship(id);
            if (s != null) result.add(s);
        }
        return ResponseEntity.ok(result);
    }

    @GetMapping("/scholarships/saved/ids")
    public ResponseEntity<Set<Long>> getSavedScholarshipIds(Principal principal) {
        Long studentId = studentService.getProfileEntityByEmail(principal.getName()).getId();
        return ResponseEntity.ok(savedScholarshipRepository.findByStudentId(studentId).stream()
                .map(s -> s.getScholarshipId())
                .collect(Collectors.toCollection(LinkedHashSet::new)));
    }

    @GetMapping("/scholarships/{id:\\d+}")
    public ResponseEntity<Map<String, Object>> getScholarshipById(@PathVariable Long id) {
        Map<String, Object> s = scholarshipClient.getScholarship(id);
        if (s == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(s);
    }

    @GetMapping("/scholarships/{id:\\d+}/eligibility")
    public ResponseEntity<Map<String, Object>> getScholarshipEligibility(Principal principal, @PathVariable Long id) {
        Long studentId = studentService.getProfileEntityByEmail(principal.getName()).getId();
        Map<String, Object> result = scholarshipClient.evaluateEligibility(studentId, id);
        if (result == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(result);
    }

    @PostMapping("/scholarships/{id:\\d+}/save")
    public ResponseEntity<Void> saveScholarship(@PathVariable Long id, Principal principal) {
        Long studentId = studentService.getProfileEntityByEmail(principal.getName()).getId();
        if (!savedScholarshipRepository.existsByStudentIdAndScholarshipId(studentId, id)) {
            savedScholarshipRepository.save(com.eden.scholarship.modules.student.entity.SavedScholarship.builder()
                    .student(studentService.getProfileEntityByEmail(principal.getName()))
                    .scholarshipId(id)
                    .build());
        }
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/scholarships/{id:\\d+}/save")
    public ResponseEntity<Void> unsaveScholarship(@PathVariable Long id, Principal principal) {
        Long studentId = studentService.getProfileEntityByEmail(principal.getName()).getId();
        savedScholarshipRepository.deleteByStudentIdAndScholarshipId(studentId, id);
        return ResponseEntity.ok().build();
    }

    @SuppressWarnings("unchecked")
    private Map<String, Object> toMap(Object dto) {
        // StudentVerificationStatusDTO -> Map via Jackson for uniform field access.
        return com.fasterxml.jackson.databind.json.JsonMapper.builder().build().convertValue(dto, Map.class);
    }
}
