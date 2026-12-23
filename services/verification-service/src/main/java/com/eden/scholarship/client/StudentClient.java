package com.eden.scholarship.client;

import com.eden.scholarship.modules.student.dto.StudentDocumentDTO;
import com.eden.scholarship.modules.student.dto.StudentFinancialDetailsDTO;
import com.eden.scholarship.modules.student.dto.StudentProfileDTO;
import com.eden.scholarship.modules.student.dto.StudentSelfieDTO;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.Map;

@Component
public class StudentClient {

    private static final Logger log = LoggerFactory.getLogger(StudentClient.class);

    private final RestTemplate restTemplate;

    @Value("${services.student-service.url:http://localhost:8082}")
    private String studentServiceUrl;

    public StudentClient() {
        this.restTemplate = new RestTemplate();
    }

    public StudentDocumentDTO getStudentDocument(Long documentId) {
        try {
            String url = studentServiceUrl + "/api/student-documents/internal/" + documentId;
            return restTemplate.getForObject(url, StudentDocumentDTO.class);
        } catch (Exception e) {
            log.warn("Failed to fetch document {} from student-service: {}", documentId, e.getMessage());
            return null;
        }
    }

    public StudentProfileDTO getStudentProfile(Long studentId) {
        try {
            String url = studentServiceUrl + "/api/students/internal/" + studentId;
            return restTemplate.getForObject(url, StudentProfileDTO.class);
        } catch (Exception e) {
            log.warn("Failed to fetch student profile {} from student-service: {}", studentId, e.getMessage());
            return null;
        }
    }

    public StudentFinancialDetailsDTO getFinancialDetails(Long studentId) {
        try {
            String url = studentServiceUrl + "/api/students/internal/" + studentId + "/financials";
            return restTemplate.getForObject(url, StudentFinancialDetailsDTO.class);
        } catch (Exception e) {
            log.warn("Failed to fetch financial details for student {} from student-service: {}", studentId, e.getMessage());
            return null;
        }
    }

    public StudentSelfieDTO getLatestSelfie(Long studentId) {
        try {
            String url = studentServiceUrl + "/api/students/internal/" + studentId + "/selfie";
            return restTemplate.getForObject(url, StudentSelfieDTO.class);
        } catch (Exception e) {
            log.warn("Failed to fetch selfie for student {} from student-service: {}", studentId, e.getMessage());
            return null;
        }
    }

    public void updateVerificationStatus(Long studentId, boolean identityVerified, String readinessStatus) {
        try {
            String url = studentServiceUrl + "/api/students/internal/" + studentId + "/verification-status";
            Map<String, Object> body = new HashMap<>();
            body.put("identityVerified", identityVerified);
            body.put("verificationReadinessStatus", readinessStatus);
            restTemplate.put(url, body);
            log.info("Successfully updated verification status for student {} to identityVerified={}, status={}", studentId, identityVerified, readinessStatus);
        } catch (Exception e) {
            log.warn("Failed to update verification status for student {}: {}", studentId, e.getMessage());
        }
    }
}
