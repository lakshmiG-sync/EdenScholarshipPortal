package com.eden.scholarship.client;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.util.Map;

@Component
public class ScholarshipClient {

    private static final Logger log = LoggerFactory.getLogger(ScholarshipClient.class);
    private final RestTemplate restTemplate;

    @Value("${services.scholarship-service.url:http://localhost:8084}")
    private String scholarshipServiceUrl;

    public ScholarshipClient() {
        this.restTemplate = new RestTemplate();
    }

    public Map<String, Object> getScholarship(Long id) {
        try {
            String url = scholarshipServiceUrl + "/api/scholarships/internal/" + id;
            return restTemplate.getForObject(url, Map.class);
        } catch (Exception e) {
            log.warn("Failed to fetch scholarship details for id {}: {}", id, e.getMessage());
            return null;
        }
    }
}
