package com.eden.scholarship.modules.scholarship.service;

import com.eden.scholarship.client.StudentClient;
import com.eden.scholarship.modules.scholarship.dto.ScholarshipEligibilityDTO;
import com.eden.scholarship.modules.scholarship.entity.Scholarship;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class ScholarshipEligibilityEngine {

    private static final Logger log = LoggerFactory.getLogger(ScholarshipEligibilityEngine.class);

    @Autowired
    private StudentClient studentClient;

    public ScholarshipEligibilityDTO evaluate(Long studentId, Scholarship scholarship) {
        if (studentId == null || scholarship == null) {
            return ScholarshipEligibilityDTO.builder()
                    .isEligible(false)
                    .isIdentityReadinessPassed(false)
                    .isCriteriaPassed(false)
                    .lockReason("Invalid student ID or scholarship specification.")
                    .missingDocuments(Collections.emptyList())
                    .failedCriteria(Collections.singletonList("Invalid specification"))
                    .build();
        }

        Map<String, Object> studentProfile = studentClient.getStudentProfile(studentId);
        boolean identityReadinessPassed = studentProfile != null && Boolean.TRUE.equals(studentProfile.get("identityVerified"));
        boolean criteriaPassed = identityReadinessPassed;

        List<String> failedCriteria = new ArrayList<>();
        if (!identityReadinessPassed) {
            failedCriteria.add("Identity verification incomplete.");
        }

        boolean isEligible = identityReadinessPassed;
        String lockReason = isEligible ? null : "Locked: Identity verification required.";

        return ScholarshipEligibilityDTO.builder()
                .scholarshipId(scholarship.getId())
                .scholarshipTitle(scholarship.getTitle())
                .scholarshipType(scholarship.getScholarshipType())
                .awardAmount(scholarship.getAwardAmount())
                .endDate(scholarship.getEndDate())
                .isEligible(isEligible)
                .isIdentityReadinessPassed(identityReadinessPassed)
                .isCriteriaPassed(criteriaPassed)
                .lockReason(lockReason)
                .missingDocuments(Collections.emptyList())
                .failedCriteria(failedCriteria)
                .build();
    }
}
