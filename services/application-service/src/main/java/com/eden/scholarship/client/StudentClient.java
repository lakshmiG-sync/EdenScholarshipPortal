 package com.eden.scholarship.client;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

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

    public Map<String, Object> getStudentProfileByEmail(String email) {
        try {
            String url = studentServiceUrl + "/api/students/internal/by-email?email=" + email;
            return restTemplate.getForObject(url, Map.class);
        } catch (Exception e) {
            log.warn("Failed to fetch student profile for email {}: {}", email, e.getMessage());
            return null;
        }
    }

    public Map<String, Object> getStudentProfile(Long id) {
        try {
            String url = studentServiceUrl + "/api/students/internal/" + id;
            return restTemplate.getForObject(url, Map.class);
        } catch (Exception e) {
            log.warn("Failed to fetch student profile for id {}: {}", id, e.getMessage());
            return null;
        }
    }
}
