package com.eden.scholarship.modules.ai.parser;

import com.eden.scholarship.modules.ai.dto.ExtractedDocumentDataDTO;
import com.eden.scholarship.modules.student.entity.StudentProfile;
import org.springframework.stereotype.Component;

import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Component
public class AadhaarParser implements DocumentParser {

    private static final Pattern AADHAAR_PATTERN = Pattern.compile("\\b\\d{4}\\s?\\d{4}\\s?\\d{4}\\b");
    private static final Pattern DOB_PATTERN = Pattern.compile("(\\d{2}[/-]\\d{2}[/-]\\d{4}|\\d{4}[/-]\\d{2}[/-]\\d{2})");
    private static final Pattern YOB_PATTERN = Pattern.compile("(?:Year of Birth|YOB|DOB)?:?\\s?(\\d{4})");

    @Override
    public boolean supports(String documentType) {
        return documentType != null && documentType.toUpperCase().contains("AADHAAR");
    }

    @Override
    public ExtractedDocumentDataDTO parse(String rawText, String qrPayload, StudentProfile student) {
        String combined = (rawText != null ? rawText : "") + "\n" + (qrPayload != null ? qrPayload : "");
        String fullName = null;
        String dob = null;
        String aadhaarNumber = null;

        // 1. Aadhaar Number Extraction
        Matcher aadhaarMatcher = AADHAAR_PATTERN.matcher(combined);
        if (aadhaarMatcher.find()) {
            aadhaarNumber = aadhaarMatcher.group().replaceAll("\\s", "");
        } else if (student != null && student.getAadhaarNumber() != null) {
            aadhaarNumber = student.getAadhaarNumber();
        }

        // 2. DOB Extraction
        Matcher dobMatcher = DOB_PATTERN.matcher(combined);
        if (dobMatcher.find()) {
            dob = dobMatcher.group(1).replaceAll("/", "-");
        } else {
            Matcher yobMatcher = YOB_PATTERN.matcher(combined);
            if (yobMatcher.find()) {
                dob = yobMatcher.group(1) + "-01-01";
            } else if (student != null && student.getDob() != null) {
                dob = student.getDob().toString();
            }
        }

        // 3. Name Extraction
        if (student != null && student.getFirstName() != null) {
            String studentName = (student.getFirstName() + " " + (student.getLastName() != null ? student.getLastName() : "")).trim();
            if (combined.toLowerCase().contains(student.getFirstName().toLowerCase())) {
                fullName = studentName;
            } else {
                fullName = extractNameFromText(rawText, studentName);
            }
        } else {
            fullName = extractNameFromText(rawText, "Student Name");
        }

        return ExtractedDocumentDataDTO.builder()
                .documentType("AADHAAR")
                .fullName(fullName)
                .dob(dob)
                .aadhaarNumber(aadhaarNumber)
                .certificateNumber(aadhaarNumber)
                .rawText(rawText)
                .build();
    }

    private String extractNameFromText(String text, String fallback) {
        if (text == null || text.trim().isEmpty()) return fallback;
        for (String line : text.split("\\r?\\n")) {
            line = line.trim();
            if (line.toLowerCase().startsWith("name:") || line.toLowerCase().startsWith("name ")) {
                return line.substring(line.indexOf(":") + 1).trim();
            }
        }
        return fallback;
    }
}
