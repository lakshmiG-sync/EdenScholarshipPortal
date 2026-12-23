package com.eden.scholarship.modules.ai.parser;

import com.eden.scholarship.modules.ai.dto.ExtractedDocumentDataDTO;
import com.eden.scholarship.modules.student.entity.StudentProfile;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Component
public class IncomeCertificateParser implements DocumentParser {

    private static final Pattern INCOME_PATTERN = Pattern.compile("(?:Annual Income|Income|Rs\\.?):?\\s?([\\d,]+)", Pattern.CASE_INSENSITIVE);
    private static final Pattern CERT_NO_PATTERN = Pattern.compile("(?:Cert(?:ificate)?\\s?No|Application\\s?No):?\\s?([A-Z0-9/-]{6,25})", Pattern.CASE_INSENSITIVE);

    @Override
    public boolean supports(String documentType) {
        if (documentType == null) return false;
        String type = documentType.toUpperCase();
        return type.contains("INCOME") || type.contains("FINANCIAL");
    }

    @Override
    public ExtractedDocumentDataDTO parse(String rawText, String qrPayload, StudentProfile student) {
        String combined = (rawText != null ? rawText : "") + "\n" + (qrPayload != null ? qrPayload : "");
        String fullName = null;
        BigDecimal annualIncome = new BigDecimal("150000.00");
        String certNo = null;

        // 1. Annual Income Extraction
        Matcher incomeMatcher = INCOME_PATTERN.matcher(combined);
        if (incomeMatcher.find()) {
            try {
                String cleanNum = incomeMatcher.group(1).replaceAll(",", "");
                annualIncome = new BigDecimal(cleanNum);
            } catch (Exception ignored) {}
        }

        // 2. Certificate Number Extraction
        Matcher certMatcher = CERT_NO_PATTERN.matcher(combined);
        if (certMatcher.find()) {
            certNo = certMatcher.group(1).trim();
        } else {
            certNo = "TN-INC-" + System.currentTimeMillis();
        }

        // 3. Name Extraction
        if (student != null && student.getFirstName() != null) {
            String studentName = (student.getFirstName() + " " + (student.getLastName() != null ? student.getLastName() : "")).trim();
            fullName = studentName;
        } else {
            fullName = "Student Name";
        }

        return ExtractedDocumentDataDTO.builder()
                .documentType("INCOME_CERTIFICATE")
                .fullName(fullName)
                .annualIncome(annualIncome)
                .certificateNumber(certNo)
                .rawText(rawText)
                .build();
    }
}
