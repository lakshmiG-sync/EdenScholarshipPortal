package com.eden.scholarship.client;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.util.Collections;
import java.util.List;
import java.util.Map;

/**
 * Client for application-service. Student applications are owned by
 * application-service; student-service proxies them for the student portal.
 */
@Component
public class ApplicationClient {

    private static final Logger log = LoggerFactory.getLogger(ApplicationClient.class);

    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${services.application-service.url:http://localhost:8085}")
    private String applicationServiceUrl;

    /** All applications for one student (resolved by studentId). */
    public List<Map<String, Object>> getApplicationsByStudent(Long studentId) {
        try {
            ResponseEntity<List<Map<String, Object>>> resp = restTemplate.exchange(
                    applicationServiceUrl + "/api/applications/internal/student/" + studentId,
                    HttpMethod.GET, null, new ParameterizedTypeReference<List<Map<String, Object>>>() {});
            return resp.getBody() != null ? resp.getBody() : Collections.emptyList();
        } catch (Exception e) {
            log.warn("Failed to fetch applications for student {}: {}", studentId, e.getMessage());
            return Collections.emptyList();
        }
    }

    /** One application. */
    public Map<String, Object> getApplication(Long applicationId) {
        try {
            return restTemplate.getForObject(applicationServiceUrl + "/api/applications/internal/" + applicationId, Map.class);
        } catch (Exception e) {
            log.warn("Failed to fetch application {}: {}", applicationId, e.getMessage());
            return null;
        }
    }

    /** Update an application's status (withdrawals from the student portal). */
    public Map<String, Object> updateApplicationStatus(Long applicationId, String status, String remarks) {
        try {
            String url = applicationServiceUrl + "/api/applications/internal/" + applicationId
                    + "/status?status=" + status + (remarks != null ? "&remarks=" + remarks : "");
            return restTemplate.patchForObject(url, null, Map.class);
        } catch (Exception e) {
            log.warn("Failed to update application {} status: {}", applicationId, e.getMessage());
            return null;
        }
    }

    /** Application status counts for one student (dashboard aggregates). */
    public Map<String, Object> getStatusCountsForStudent(Long studentId) {
        try {
            ResponseEntity<Map<String, Object>> resp = restTemplate.exchange(
                    applicationServiceUrl + "/api/applications/internal/student/" + studentId + "/status-counts",
                    HttpMethod.GET, null, new ParameterizedTypeReference<Map<String, Object>>() {});
            return resp.getBody() != null ? resp.getBody() : Collections.emptyMap();
        } catch (Exception e) {
            log.warn("Failed to fetch application status counts for student {}: {}", studentId, e.getMessage());
            return Collections.emptyMap();
        }
    }
}
