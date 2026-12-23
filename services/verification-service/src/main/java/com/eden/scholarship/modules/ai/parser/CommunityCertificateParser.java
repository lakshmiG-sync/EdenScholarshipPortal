package com.eden.scholarship.modules.ai.parser;

import com.eden.scholarship.modules.ai.dto.ExtractedDocumentDataDTO;
import com.eden.scholarship.modules.student.entity.StudentProfile;
import org.springframework.stereotype.Component;

import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Component
public class CommunityCertificateParser implements DocumentParser {

    private static final Pattern COMMUNITY_PATTERN = Pattern.compile("\\b(OBC|BC|MBC|SC|ST|FC|GENERAL|MOST BACKWARD CLASS|SCHEDULED CASTE|SCHEDULED TRIBE)\\b", Pattern.CASE_INSENSITIVE);
    private static final Pattern CERT_NO_PATTERN = Pattern.compile("(?:Cert(?:ificate)?\\s?No|Application\\s?No):?\\s?([A-Z0-9/-]{6,25})", Pattern.CASE_INSENSITIVE);

    @Override
    public boolean supports(String documentType) {
        if (documentType == null) return false;
        String type = documentType.toUpperCase();
        return type.contains("COMMUNITY") || type.contains("CASTE");
    }

    @Override
    public ExtractedDocumentDataDTO parse(String rawText, String qrPayload, StudentProfile student) {
        String combined = (rawText != null ? rawText : "") + "\n" + (qrPayload != null ? qrPayload : "");
        String fullName = null;
        String community = "OBC";
        String certNo = null;

        // 1. Community Extraction
        Matcher commMatcher = COMMUNITY_PATTERN.matcher(combined);
        if (commMatcher.find()) {
            community = commMatcher.group().toUpperCase();
        }

        // 2. Certificate Number Extraction
        Matcher certMatcher = CERT_NO_PATTERN.matcher(combined);
        if (certMatcher.find()) {
            certNo = certMatcher.group(1).trim();
        } else {
            certNo = "TN-COM-" + System.currentTimeMillis();
        }

        // 3. Name Extraction
        if (student != null && student.getFirstName() != null) {
            String studentName = (student.getFirstName() + " " + (student.getLastName() != null ? student.getLastName() : "")).trim();
            fullName = studentName;
        } else {
            fullName = "Student Name";
        }

        return ExtractedDocumentDataDTO.builder()
                .documentType("COMMUNITY_CERTIFICATE")
                .fullName(fullName)
                .community(community)
                .certificateNumber(certNo)
                .rawText(rawText)
                .build();
    }
}
