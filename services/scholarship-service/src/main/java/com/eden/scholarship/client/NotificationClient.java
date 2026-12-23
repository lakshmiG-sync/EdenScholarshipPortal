package com.eden.scholarship.client;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.util.Collections;
import java.util.List;
import java.util.Map;

/**
 * Client for notification-service. Forwards the caller's bearer token so that
 * user-scoped endpoints (list, mark read) act on the caller's identity.
 */
@Component
public class NotificationClient {

    private static final Logger log = LoggerFactory.getLogger(NotificationClient.class);

    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${services.notification-service.url:http://localhost:8086}")
    private String notificationServiceUrl;

    /** Org-wide notices for the owner portal. */
    public List<Map<String, Object>> getOrganizationNotices(Long organizationId) {
        try {
            ResponseEntity<List<Map<String, Object>>> resp = restTemplate.exchange(
                    notificationServiceUrl + "/api/notifications/internal/organization/" + organizationId,
                    HttpMethod.GET, null, new ParameterizedTypeReference<List<Map<String, Object>>>() {});
            return resp.getBody() != null ? resp.getBody() : Collections.emptyList();
        } catch (Exception e) {
            log.warn("Failed to fetch organization notices for org {}: {}", organizationId, e.getMessage());
            return Collections.emptyList();
        }
    }

    /** User-visible notifications (direct + org-wide), identity carried by bearer token. */
    public List<Map<String, Object>> getUserNotifications(String bearerToken, String category, boolean unreadOnly) {
        try {
            HttpHeaders headers = new HttpHeaders();
            if (bearerToken != null && !bearerToken.isBlank()) {
                headers.set("Authorization", bearerToken);
            }
            ResponseEntity<List<Map<String, Object>>> resp = restTemplate.exchange(
                    notificationServiceUrl + "/api/notifications?unreadOnly=" + unreadOnly
                            + (category != null && !category.isBlank() ? "&category=" + category : ""),
                    HttpMethod.GET, new HttpEntity<>(headers),
                    new ParameterizedTypeReference<List<Map<String, Object>>>() {});
            return resp.getBody() != null ? resp.getBody() : Collections.emptyList();
        } catch (Exception e) {
            log.warn("Failed to fetch user notifications: {}", e.getMessage());
            return Collections.emptyList();
        }
    }

    /** Mark one notification read (owner portal passthrough). */
    public Map<String, Object> markRead(Long id, String bearerToken) {
        try {
            HttpHeaders headers = new HttpHeaders();
            if (bearerToken != null && !bearerToken.isBlank()) {
                headers.set("Authorization", bearerToken);
            }
            ResponseEntity<Map<String, Object>> resp = restTemplate.exchange(
                    notificationServiceUrl + "/api/notifications/" + id + "/read",
                    HttpMethod.PUT, new HttpEntity<>(headers),
                    new ParameterizedTypeReference<Map<String, Object>>() {});
            return resp.getBody();
        } catch (Exception e) {
            log.warn("Failed to mark notification {} read: {}", id, e.getMessage());
            return Map.of("message", "Notification service unavailable");
        }
    }

    /** Mark all notifications read (owner portal passthrough). */
    public Map<String, Object> markAllRead(String bearerToken) {
        try {
            HttpHeaders headers = new HttpHeaders();
            if (bearerToken != null && !bearerToken.isBlank()) {
                headers.set("Authorization", bearerToken);
            }
            ResponseEntity<Map<String, Object>> resp = restTemplate.exchange(
                    notificationServiceUrl + "/api/notifications/read-all",
                    HttpMethod.PUT, new HttpEntity<>(headers),
                    new ParameterizedTypeReference<Map<String, Object>>() {});
            return resp.getBody();
        } catch (Exception e) {
            log.warn("Failed to mark all notifications read: {}", e.getMessage());
            return Map.of("message", "Notification service unavailable");
        }
    }
}
