package com.eden.scholarship.modules.notification.service;

import com.google.api.services.gmail.Gmail;
import com.google.api.services.gmail.model.Message;
import jakarta.mail.Session;
import jakarta.mail.internet.InternetAddress;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.Properties;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    @Autowired
    private GmailOAuthService gmailOAuthService;

    @Autowired(required = false)
    private JavaMailSender mailSender;

    public void sendEmail(String to, String subject, String body) {
        log.info("Requesting Email delivery to {}: Subject='{}'", to, subject);
        String htmlBody = buildEmailTemplate(subject, "<div style='font-size:15px; line-height:1.6; color:#374151;'>" + body.replace("\n", "<br>") + "</div>");
        
        try {
            sendGmailApiEmail(to, subject, htmlBody);
            log.info("[GMAIL OAUTH] Successfully delivered email to {} via Gmail API", to);
            return;
        } catch (Exception e) {
            log.warn("[GMAIL OAUTH] Gmail API send attempt info: {}. Falling back to JavaMailSender/Console logging...", e.getMessage());
        }

        // Fallback to JavaMailSender if configured
        if (mailSender != null) {
            try {
                SimpleMailMessage message = new SimpleMailMessage();
                message.setTo(to);
                message.setSubject(subject);
                message.setText(body);
                mailSender.send(message);
                log.info("Successfully sent email to {} via JavaMailSender fallback", to);
            } catch (Exception ex) {
                log.warn("JavaMailSender fallback info for {}: {}", to, ex.getMessage());
            }
        }
    }

    public Message sendGmailApiEmail(String toEmail, String subject, String htmlBody) {
        if (toEmail == null || toEmail.isBlank()) {
            throw new IllegalArgumentException("Recipient email address is required.");
        }

        String cleanEmail = toEmail.replaceAll("[\\r\\n\\t]", "").trim().toLowerCase();

        try {
            Gmail service = gmailOAuthService.getGmailService();
            String senderEmail = gmailOAuthService.getSenderEmail();

            Properties props = new Properties();
            Session session = Session.getDefaultInstance(props, null);

            MimeMessage email = new MimeMessage(session);
            email.setFrom(new InternetAddress(senderEmail));
            email.addRecipient(jakarta.mail.Message.RecipientType.TO, new InternetAddress(cleanEmail, true));
            email.setSubject(subject, StandardCharsets.UTF_8.name());
            email.setContent(htmlBody, "text/html; charset=UTF-8");

            ByteArrayOutputStream buffer = new ByteArrayOutputStream();
            email.writeTo(buffer);
            byte[] rawMessageBytes = buffer.toByteArray();
            String encodedEmail = Base64.getUrlEncoder().encodeToString(rawMessageBytes);

            Message message = new Message();
            message.setRaw(encodedEmail);

            Message sentMessage = service.users().messages().send("me", message).execute();
            if (sentMessage == null || sentMessage.getId() == null) {
                throw new RuntimeException("Gmail API did not return a valid message ID.");
            }
            log.info("[GMAIL API] Email sent successfully to {}. Gmail Message ID: {}", cleanEmail, sentMessage.getId());
            return sentMessage;
        } catch (Exception e) {
            log.error("[GMAIL API] Send failed for {}: {}", cleanEmail, e.getMessage());
            throw new RuntimeException("Gmail API delivery failed: " + e.getMessage(), e);
        }
    }

    public void sendOtpEmail(String toEmail, String otp, String purpose) {
        String subject = "EDEN Verification Code: " + otp;
        String htmlContent = buildEmailTemplate(
                "Security Verification Code",
                "<p>You are attempting to complete <strong>" + purpose.replace("_", " ") + "</strong> on the EDEN Scholarship Platform.</p>" +
                "<div style='background-color:#F3EFFE; border-radius:8px; padding:20px; text-align:center; margin:24px 0;'>" +
                "  <span style='font-size:32px; font-weight:800; letter-spacing:6px; color:#6B46C1;'>" + otp + "</span>" +
                "  <p style='margin-top:8px; font-size:12px; color:#666;'>This code is valid for 10 minutes and can only be used once.</p>" +
                "</div>" +
                "<p style='color:#718096; font-size:13px;'>If you did not request this code, please ignore this message.</p>"
        );
        sendEmail(toEmail, subject, htmlContent);
    }

    private String buildEmailTemplate(String headerTitle, String bodyContent) {
        return "<!DOCTYPE html>" +
               "<html>" +
               "<head><meta charset='UTF-8'></head>" +
               "<body style='font-family:-apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, sans-serif; background-color:#F7FAFC; margin:0; padding:20px;'>" +
               "  <table width='100%' cellpadding='0' cellspacing='0' style='max-width:600px; margin:0 auto; background-color:#FFFFFF; border-radius:12px; overflow:hidden; box-shadow:0 4px 6px rgba(0,0,0,0.05);'>" +
               "    <tr>" +
               "      <td style='background-color:#4C1D95; padding:24px 32px; text-align:center;'>" +
               "        <h1 style='color:#FFFFFF; margin:0; font-size:22px; font-weight:700; letter-spacing:1px;'>EDEN SCHOLARSHIP PORTAL</h1>" +
               "      </td>" +
               "    </tr>" +
               "    <tr>" +
               "      <td style='padding:32px;'>" +
               "        <h2 style='color:#1F2937; margin-top:0; font-size:18px; font-weight:600;'>" + headerTitle + "</h2>" +
               "        " + bodyContent + "" +
               "      </td>" +
               "    </tr>" +
               "    <tr>" +
               "      <td style='background-color:#F3F4F6; padding:16px 32px; text-align:center; font-size:12px; color:#6B7280;'>" +
               "        &copy; 2026 EDEN Platform Services. All rights reserved." +
               "      </td>" +
               "    </tr>" +
               "  </table>" +
               "</body>" +
               "</html>";
    }
}
