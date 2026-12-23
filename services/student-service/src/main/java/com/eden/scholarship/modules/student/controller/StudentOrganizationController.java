package com.eden.scholarship.modules.student.controller;

import com.eden.scholarship.client.ScholarshipClient;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Verified organization directory for students (Trusted Boards page).
 * Served live from scholarship-service organizations — approved organizations only.
 */
@RestController
@RequestMapping({"/api/student/organisations", "/api/trusted-boards"})
@CrossOrigin(origins = "*")
public class StudentOrganizationController {

    @Autowired
    private ScholarshipClient scholarshipClient;

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getOrganisations(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String category) {
        List<Map<String, Object>> orgs = scholarshipClient.getVerifiedOrganizations();
        List<Map<String, Object>> filtered = new ArrayList<>();
        for (Map<String, Object> o : orgs) {
            if (category != null && !category.isEmpty() && !"All".equalsIgnoreCase(category)
                    && !category.equalsIgnoreCase(str(o.get("organizationType")))) {
                continue;
            }
            if (search != null && !search.isBlank()) {
                String q = search.toLowerCase();
                String name = str(o.get("organizationName")).toLowerCase();
                String reg = str(o.get("registrationNumber")).toLowerCase();
                if (!name.contains(q) && !reg.contains(q)) continue;
            }
            filtered.add(o);
        }
        return ResponseEntity.ok(filtered);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> getOrganisationById(@PathVariable Long id) {
        Map<String, Object> org = scholarshipClient.getOrganization(id);
        if (org == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(org);
    }

    private String str(Object o) {
        return o != null ? o.toString() : "";
    }
}
