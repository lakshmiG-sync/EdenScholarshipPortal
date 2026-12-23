package com.eden.scholarship.modules.scholarship.controller;

import com.eden.scholarship.modules.organization.repository.OrganizationRepository;
import com.eden.scholarship.modules.scholarship.dto.AdminDashboardDTO;
import com.eden.scholarship.modules.scholarship.repository.ScholarshipRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/admin/dashboard")
@CrossOrigin(origins = "*")
@PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORGANIZATION_ADMIN', 'ADMIN')")
public class AdminDashboardController {

    @Autowired
    private OrganizationRepository organizationRepository;

    @Autowired
    private ScholarshipRepository scholarshipRepository;

    @GetMapping("/stats")
    public ResponseEntity<AdminDashboardDTO> getDashboardStats() {
        long orgCount = organizationRepository.count();
        long scholarshipCount = scholarshipRepository.count();

        // Real monthly scholarship creation trend for the last 8 months
        List<AdminDashboardDTO.ApplicationTrendDTO> trend = new ArrayList<>();
        java.time.LocalDate today = java.time.LocalDate.now();
        for (int i = 7; i >= 0; i--) {
            java.time.YearMonth month = java.time.YearMonth.from(today.minusMonths(i));
            long count = scholarshipRepository.countByCreatedAtAfter(month.atDay(1).atStartOfDay());
            trend.add(AdminDashboardDTO.ApplicationTrendDTO.builder()
                    .month(month.getMonth().name().substring(0, 3))
                    .count(count)
                    .build());
        }

        AdminDashboardDTO dto = AdminDashboardDTO.builder()
                .totalOrganisations(orgCount)
                .totalOrganizations(orgCount)
                .totalApplicants(0)
                .totalStudents(0)
                .totalApplications((int) scholarshipCount)
                .annualUsers(orgCount)
                .applicationTrend(trend)
                .topOrganizations(new ArrayList<>())
                .recentStudents(new ArrayList<>())
                .build();

        return ResponseEntity.ok(dto);
    }
}
