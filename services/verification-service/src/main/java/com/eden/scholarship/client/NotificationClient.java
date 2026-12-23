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

    public void sendEmail(String toEmail, String subject, String bodyText) {
        try {
            String url = notificationServiceUrl + "/api/notifications/email";
            Map<String, String> body = new HashMap<>();
            body.put("to", toEmail);
            body.put("subject", subject);
            body.put("text", bodyText);
            restTemplate.postForLocation(url, body);
            log.info("Sent email notification to {} via notification-service", toEmail);
        } catch (Exception e) {
            log.warn("Failed to send email notification to {}: {}", toEmail, e.getMessage());
        }
    }
}
