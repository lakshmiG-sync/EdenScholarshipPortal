package com.eden.scholarship.modules.ai.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class VerificationResultDTO {
    private Long documentId;
    private Long studentId;
    private String documentType;
    private VerificationStatus verificationStatus;
    private Double confidenceScore;
    private List<String> matchedFields;
    private List<String> mismatchedFields;
    private String verificationNotes;
    private Boolean qrDetected;
    private String qrPayload;
    private ExtractedDocumentDataDTO extractedFields;
    private String rawOcrPreview;
    private Double faceMatchScore;
    private Boolean faceMatched;
    private ExtractedDocumentDataDTO extractedData;
}
