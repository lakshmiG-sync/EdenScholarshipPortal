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
 * Client for verification-service internal org-scoped endpoints
 * (verification cases, AI audits, activity logs, counts).
 */
@Component
public class VerificationClient {

    private static final Logger log = LoggerFactory.getLogger(VerificationClient.class);

    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${services.verification-service.url:http://localhost:8083}")
    private String verificationServiceUrl;

    /** Live verification counters for one organization. */
    public Map<String, Object> getOrgCounts(Long organizationId) {
        try {
            ResponseEntity<Map<String, Object>> resp = restTemplate.exchange(
                    verificationServiceUrl + "/api/verification/internal/organization/" + organizationId + "/counts",
                    HttpMethod.GET, null, new ParameterizedTypeReference<Map<String, Object>>() {});
            return resp.getBody() != null ? resp.getBody() : Collections.emptyMap();
        } catch (Exception e) {
            log.warn("Failed to fetch verification counts for org {}: {}", organizationId, e.getMessage());
            return Collections.emptyMap();
        }
    }

    /** Enriched verification cases for one organization. */
    public List<Map<String, Object>> getOrgCases(Long organizationId) {
        try {
            ResponseEntity<List<Map<String, Object>>> resp = restTemplate.exchange(
                    verificationServiceUrl + "/api/verification/internal/organization/" + organizationId + "/cases",
                    HttpMethod.GET, null, new ParameterizedTypeReference<List<Map<String, Object>>>() {});
            return resp.getBody() != null ? resp.getBody() : Collections.emptyList();
        } catch (Exception e) {
            log.warn("Failed to fetch verification cases for org {}: {}", organizationId, e.getMessage());
            return Collections.emptyList();
        }
    }

    /** AI extraction audits for one organization. */
    public List<Map<String, Object>> getOrgAudits(Long organizationId) {
        try {
            ResponseEntity<List<Map<String, Object>>> resp = restTemplate.exchange(
                    verificationServiceUrl + "/api/verification/internal/organization/" + organizationId + "/audits",
                    HttpMethod.GET, null, new ParameterizedTypeReference<List<Map<String, Object>>>() {});
            return resp.getBody() != null ? resp.getBody() : Collections.emptyList();
        } catch (Exception e) {
            log.warn("Failed to fetch verification audits for org {}: {}", organizationId, e.getMessage());
            return Collections.emptyList();
        }
    }
}
