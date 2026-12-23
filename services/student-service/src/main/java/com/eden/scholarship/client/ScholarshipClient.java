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
 * Client for scholarship-service. All scholarships, eligibility results and
 * organization profiles come live from scholarship-service databases.
 */
@Component
public class ScholarshipClient {

    private static final Logger log = LoggerFactory.getLogger(ScholarshipClient.class);

    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${services.scholarship-service.url:http://localhost:8084}")
    private String scholarshipServiceUrl;

    /** All published scholarships. */
    public List<Map<String, Object>> getPublishedScholarships() {
        try {
            ResponseEntity<List<Map<String, Object>>> resp = restTemplate.exchange(
                    scholarshipServiceUrl + "/api/scholarships/internal",
                    HttpMethod.GET, null, new ParameterizedTypeReference<List<Map<String, Object>>>() {});
            return resp.getBody() != null ? resp.getBody() : Collections.emptyList();
        } catch (Exception e) {
            log.warn("Failed to fetch published scholarships: {}", e.getMessage());
            return Collections.emptyList();
        }
    }

    /** One scholarship. */
    public Map<String, Object> getScholarship(Long id) {
        try {
            return restTemplate.getForObject(scholarshipServiceUrl + "/api/scholarships/internal/" + id, Map.class);
        } catch (Exception e) {
            log.warn("Failed to fetch scholarship {}: {}", id, e.getMessage());
            return null;
        }
    }

    /** Approved organizations for the student trusted-boards directory. */
    public List<Map<String, Object>> getVerifiedOrganizations() {
        try {
            ResponseEntity<List<Map<String, Object>>> resp = restTemplate.exchange(
                    scholarshipServiceUrl + "/api/organizations/internal/verified",
                    HttpMethod.GET, null, new ParameterizedTypeReference<List<Map<String, Object>>>() {});
            return resp.getBody() != null ? resp.getBody() : Collections.emptyList();
        } catch (Exception e) {
            log.warn("Failed to fetch verified organizations: {}", e.getMessage());
            return Collections.emptyList();
        }
    }

    /** One organization (public profile). */
    public Map<String, Object> getOrganization(Long id) {
        try {
            return restTemplate.getForObject(scholarshipServiceUrl + "/api/organizations/internal/" + id, Map.class);
        } catch (Exception e) {
            log.warn("Failed to fetch organization {}: {}", id, e.getMessage());
            return null;
        }
    }

    /** Real eligibility evaluation via the ScholarshipEligibilityEngine. */
    public Map<String, Object> evaluateEligibility(Long studentId, Long scholarshipId) {
        try {
            return restTemplate.getForObject(
                    scholarshipServiceUrl + "/api/scholarships/internal/" + scholarshipId + "/eligibility?studentId=" + studentId,
                    Map.class);
        } catch (Exception e) {
            log.warn("Failed to evaluate eligibility for student {} scholarship {}: {}", studentId, scholarshipId, e.getMessage());
            return null;
        }
    }

    /** Platform stats from application-service via scholarship-service (passthrough). */
    public Map<String, Object> getApplicationStats() {
        return null; // not used here; application stats fetched via ApplicationClient
    }
}
