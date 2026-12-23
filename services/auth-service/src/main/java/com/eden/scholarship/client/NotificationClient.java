package com.eden.scholarship.client;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.Map;

@Component
public class NotificationClient {

    private static final Logger log = LoggerFactory.getLogger(NotificationClient.class);

    private final RestTemplate restTemplate;

    @Value("${services.notification-service.url:http://localhost:8086}")
    private String notificationServiceUrl;

    public NotificationClient() {
        this.restTemplate = new RestTemplate();
    }

    public void sendOtpEmail(String email, String otpCode, String purpose) {
        try {
            String url = notificationServiceUrl + "/api/notifications/email/otp";
            Map<String, String> body = new HashMap<>();
            body.put("email", email);
            body.put("otpCode", otpCode);
            body.put("purpose", purpose);
            restTemplate.postForLocation(url, body);
            log.info("Requested OTP email delivery to {} via notification-service", email);
        } catch (Exception e) {
            log.warn("Failed to send OTP email to {}: {}", email, e.getMessage());
        }
    }

    public void sendAdminInvitationEmail(String email, String name, String role, String token) {
        try {
            String url = notificationServiceUrl + "/api/notifications/email";
            String acceptUrl = "http://localhost:5173/admin/accept-invitation?token=" + token;
            String subject = "You have been invited as an Administrator on Eden Scholarship Platform";
            String body = "Hello " + name + ",\n\n" +
                    "You have been invited to join the Eden Scholarship Platform as a " + role + ".\n\n" +
                    "Please click the link below to accept your invitation and set your password:\n" +
                    acceptUrl + "\n\n" +
                    "This invitation is valid for 72 hours.\n\n" +
                    "Best regards,\nEden Scholarship Platform Team";

            Map<String, String> payload = new HashMap<>();
            payload.put("to", email);
            payload.put("subject", subject);
            payload.put("body", body);

            restTemplate.postForEntity(url, payload, String.class);
            log.info("Requested Admin Invitation email delivery to {} ({}) via notification-service", email, role);
        } catch (Exception e) {
            log.warn("Failed to send Admin Invitation email to {}: {}", email, e.getMessage());
        }
    }
}
