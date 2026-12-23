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
 * Client for application-service statistics (real database aggregates).
 */
@Component
public class ApplicationClient {

    private static final Logger log = LoggerFactory.getLogger(ApplicationClient.class);

    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${services.application-service.url:http://localhost:8085}")
    private String applicationServiceUrl;

    /** Fetch full application statistics: totals, recency windows, per-scholarship counts, monthly trends. */
    public Map<String, Object> getApplicationStats() {
        try {
            ResponseEntity<Map<String, Object>> resp = restTemplate.exchange(
                    applicationServiceUrl + "/api/applications/internal/stats",
                    HttpMethod.GET, null, new ParameterizedTypeReference<Map<String, Object>>() {});
            return resp.getBody() != null ? resp.getBody() : Collections.emptyMap();
        } catch (Exception e) {
            log.warn("Failed to fetch application stats: {}", e.getMessage());
            return Collections.emptyMap();
        }
    }

    /** Fetch applications filtered by organization (org-scoped reads for owners). */
    public List<Map<String, Object>> getApplicationsByOrganization(Long organizationId) {
        try {
            ResponseEntity<List<Map<String, Object>>> resp = restTemplate.exchange(
                    applicationServiceUrl + "/api/applications/internal/organization/" + organizationId,
                    HttpMethod.GET, null, new ParameterizedTypeReference<List<Map<String, Object>>>() {});
            return resp.getBody() != null ? resp.getBody() : Collections.emptyList();
        } catch (Exception e) {
            log.warn("Failed to fetch applications for organization {}: {}", organizationId, e.getMessage());
            return Collections.emptyList();
        }
    }

    /** Org-scoped application status counts (dashboard/report aggregates). */
    public Map<String, Object> getOrgStatusCounts(Long organizationId) {
        try {
            ResponseEntity<Map<String, Object>> resp = restTemplate.exchange(
                    applicationServiceUrl + "/api/applications/internal/organization/" + organizationId + "/status-counts",
                    HttpMethod.GET, null, new ParameterizedTypeReference<Map<String, Object>>() {});
            return resp.getBody() != null ? resp.getBody() : Collections.emptyMap();
        } catch (Exception e) {
            log.warn("Failed to fetch status counts for organization {}: {}", organizationId, e.getMessage());
            return Collections.emptyMap();
        }
    }

    /** Platform-wide application status counts (admin reports). */
    public Map<String, Object> getAllStatusCounts() {
        try {
            ResponseEntity<Map<String, Object>> resp = restTemplate.exchange(
                    applicationServiceUrl + "/api/applications/internal/status-counts",
                    HttpMethod.GET, null, new ParameterizedTypeReference<Map<String, Object>>() {});
            return resp.getBody() != null ? resp.getBody() : Collections.emptyMap();
        } catch (Exception e) {
            log.warn("Failed to fetch platform status counts: {}", e.getMessage());
            return Collections.emptyMap();
        }
    }

    /** Org-scoped application statistics: totals, status counts, monthly trend. */
    public Map<String, Object> getOrgStats(Long organizationId) {
        try {
            ResponseEntity<Map<String, Object>> resp = restTemplate.exchange(
                    applicationServiceUrl + "/api/applications/internal/organization/" + organizationId + "/stats",
                    HttpMethod.GET, null, new ParameterizedTypeReference<Map<String, Object>>() {});
            return resp.getBody() != null ? resp.getBody() : Collections.emptyMap();
        } catch (Exception e) {
            log.warn("Failed to fetch application stats for organization {}: {}", organizationId, e.getMessage());
            return Collections.emptyMap();
        }
    }

    /** Fetch one application with org ownership validation on the application-service side. */
    public Map<String, Object> getApplicationForOrganization(Long applicationId, Long organizationId) {
        try {
            return restTemplate.getForObject(
                    applicationServiceUrl + "/api/applications/internal/" + applicationId + "?organizationId=" + organizationId,
                    Map.class);
        } catch (Exception e) {
            log.warn("Failed to fetch application {} for organization {}: {}", applicationId, organizationId, e.getMessage());
            return null;
        }
    }
}
