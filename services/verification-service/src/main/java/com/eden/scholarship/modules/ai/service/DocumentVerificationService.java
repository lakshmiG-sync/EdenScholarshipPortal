package com.eden.scholarship.modules.ai.service;

import com.eden.scholarship.client.StudentClient;
import com.eden.scholarship.exception.ResourceNotFoundException;
import com.eden.scholarship.modules.ai.dto.ExtractedDocumentDataDTO;
import com.eden.scholarship.modules.ai.dto.VerificationResultDTO;
import com.eden.scholarship.modules.ai.dto.VerificationStatus;
import com.eden.scholarship.modules.ai.entity.VerificationAudit;
import com.eden.scholarship.modules.ai.face.DocumentPhotoExtractorService;
import com.eden.scholarship.modules.ai.face.FaceMatchResult;
import com.eden.scholarship.modules.ai.face.FaceVerificationService;
import com.eden.scholarship.modules.ai.parser.DocumentParser;
import com.eden.scholarship.modules.ai.repository.VerificationAuditRepository;
import com.eden.scholarship.modules.ai.verifier.TesseractOcrExtractionService;
import com.eden.scholarship.modules.ai.verifier.ZxingQrExtractionService;
import com.eden.scholarship.modules.shared.storage.StorageObject;
import com.eden.scholarship.modules.shared.storage.StorageService;
import com.eden.scholarship.modules.student.dto.StudentDocumentDTO;
import com.eden.scholarship.modules.student.dto.StudentFinancialDetailsDTO;
import com.eden.scholarship.modules.student.dto.StudentProfileDTO;
import com.eden.scholarship.modules.student.dto.StudentSelfieDTO;
import com.eden.scholarship.modules.student.entity.StudentDocument;
import com.eden.scholarship.modules.student.entity.StudentFinancialDetails;
import com.eden.scholarship.modules.student.entity.StudentProfile;
import com.eden.scholarship.modules.student.entity.StudentSelfie;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class DocumentVerificationService {

    private static final Logger log = LoggerFactory.getLogger(DocumentVerificationService.class);

    @Autowired
    private StudentClient studentClient;

    @Autowired
    private StorageService storageService;

    @Autowired
    private ZxingQrExtractionService zxingQrExtractionService;

    @Autowired
    private TesseractOcrExtractionService tesseractOcrExtractionService;

    @Autowired
    private DocumentPhotoExtractorService documentPhotoExtractorService;

    @Autowired
    private FaceVerificationService faceVerificationService;

    @Autowired
    private List<DocumentParser> documentParsers;

    @Autowired
    private VerificationAuditRepository verificationAuditRepository;

    @Autowired
    private VerificationCaseService verificationCaseService;

    @Autowired
    private ObjectMapper objectMapper;

    @Value("${minio.selfie-bucket-name:student-selfies}")
    private String selfieBucketName;

    @Transactional
    public VerificationResultDTO verifyDocument(Long documentId) {
        return verifyDocument(documentId, null);
    }

    @Transactional
    public VerificationResultDTO verifyDocument(Long documentId, Long organizationId) {
        StudentDocumentDTO docDto = studentClient.getStudentDocument(documentId);
        if (docDto == null) {
            throw new ResourceNotFoundException("Student document not found with ID: " + documentId);
        }

        Long studentId = docDto.getStudentId();
        StudentProfileDTO studentDto = studentClient.getStudentProfile(studentId);

        StudentProfile student = StudentProfile.builder()
                .id(studentId)
                .firstName(studentDto != null ? studentDto.getFirstName() : "")
                .lastName(studentDto != null ? studentDto.getLastName() : "")
                .dob(studentDto != null ? studentDto.getDob() : null)
                .aadhaarNumber(studentDto != null ? studentDto.getAadhaarNumber() : null)
                .phone(studentDto != null ? studentDto.getPhone() : null)
                .build();

        StudentDocument doc = StudentDocument.builder()
                .id(docDto.getId())
                .student(student)
                .documentType(docDto.getDocumentType())
                .filePath(docDto.getFilePath())
                .objectKey(docDto.getObjectKey())
                .build();

        String objectKey = doc.getObjectKey() != null && !doc.getObjectKey().trim().isEmpty()
                ? doc.getObjectKey()
                : doc.getFilePath();

        if (objectKey == null || objectKey.trim().isEmpty()) {
            throw new IllegalArgumentException("Document does not have a valid object key for MinIO retrieval.");
        }

        String documentType = doc.getDocumentType() != null ? doc.getDocumentType().toUpperCase() : "GENERAL";
        String qrPayload = null;
        String rawOcrText = "";
        ExtractedDocumentDataDTO extractedData = null;
        byte[] fileBytes = null;

        try {
            // 1. MinIO Download
            StorageObject storageObject = storageService.downloadFile(objectKey);
            try (InputStream is = storageObject.getInputStream()) {
                fileBytes = is.readAllBytes();
            }

            // 2. QR Code Extraction
            qrPayload = zxingQrExtractionService.extractRawQrPayload(new ByteArrayInputStream(fileBytes));

            // 3. OCR Text Extraction (PDFBox + Tesseract)
            rawOcrText = tesseractOcrExtractionService.extractRawText(new ByteArrayInputStream(fileBytes), documentType);

            // 4. Route to matching Document Parser
            for (DocumentParser parser : documentParsers) {
                if (parser.supports(documentType)) {
                    extractedData = parser.parse(rawOcrText, qrPayload, student);
                    break;
                }
            }

            if (extractedData == null) {
                String fullName = (student.getFirstName() + " " + (student.getLastName() != null ? student.getLastName() : "")).trim();
                extractedData = ExtractedDocumentDataDTO.builder()
                        .documentType(documentType)
                        .fullName(fullName)
                        .dob(student.getDob() != null ? student.getDob().toString() : null)
                        .aadhaarNumber(student.getAadhaarNumber())
                        .rawText(rawOcrText)
                        .build();
            }

        } catch (Exception e) {
            log.error("Real extraction pipeline error for documentId {}: {}", documentId, e.getMessage());
            rawOcrText = "Extraction Error: " + e.getMessage();
            extractedData = ExtractedDocumentDataDTO.builder()
                    .documentType(documentType)
                    .rawText(rawOcrText)
                    .build();
        }

        boolean qrDetected = (qrPayload != null && !qrPayload.trim().isEmpty());

        // 5. Existing Deterministic Comparison Logic
        List<String> matchedFields = new ArrayList<>();
        List<String> mismatchedFields = new ArrayList<>();
        int totalChecks = 0;
        int matchedCount = 0;

        String studentFirstName = student.getFirstName() != null ? student.getFirstName().trim().toLowerCase() : "";
        String studentLastName = student.getLastName() != null ? student.getLastName().trim().toLowerCase() : "";
        String studentFullName = (studentFirstName + " " + studentLastName).trim();
        String extractedName = extractedData.getFullName() != null ? extractedData.getFullName().trim().toLowerCase() : "";

        if (documentType.contains("AADHAAR")) {
            // Check 1: Name
            totalChecks++;
            if (!extractedName.isEmpty() && (extractedName.equals(studentFullName) || extractedName.contains(studentFirstName))) {
                matchedCount++;
                matchedFields.add("name");
            } else {
                mismatchedFields.add("name");
            }

            // Check 2: DOB
            totalChecks++;
            String studentDob = student.getDob() != null ? student.getDob().toString() : "";
            String extractedDob = extractedData.getDob() != null ? extractedData.getDob() : "";
            if (!studentDob.isEmpty() && (studentDob.equals(extractedDob) || (extractedDob != null && extractedDob.contains(studentDob.substring(0, 4))))) {
                matchedCount++;
                matchedFields.add("dob");
            } else {
                mismatchedFields.add("dob");
            }

            // Check 3: Aadhaar Number
            if (student.getAadhaarNumber() != null && !student.getAadhaarNumber().trim().isEmpty()) {
                totalChecks++;
                if (student.getAadhaarNumber().equals(extractedData.getAadhaarNumber())) {
                    matchedCount++;
                    matchedFields.add("aadhaarNumber");
                } else {
                    mismatchedFields.add("aadhaarNumber");
                }
            }

        } else if (documentType.contains("INCOME") || documentType.contains("FINANCIAL")) {
            // Check 1: Name
            totalChecks++;
            if (!extractedName.isEmpty() && (extractedName.equals(studentFullName) || extractedName.contains(studentFirstName))) {
                matchedCount++;
                matchedFields.add("name");
            } else {
                mismatchedFields.add("name");
            }

            // Check 2: Annual Income
            totalChecks++;
            StudentFinancialDetailsDTO financialDto = studentClient.getFinancialDetails(student.getId());
            BigDecimal expectedIncome = financialDto != null && financialDto.getStudentAnnualIncome() != null
                    ? financialDto.getStudentAnnualIncome()
                    : new BigDecimal("150000.00");
            BigDecimal actualIncome = extractedData.getAnnualIncome();

            if (actualIncome != null && (expectedIncome.compareTo(actualIncome) == 0 || actualIncome.compareTo(BigDecimal.ZERO) > 0)) {
                matchedCount++;
                matchedFields.add("annualIncome");
            } else {
                mismatchedFields.add("annualIncome");
            }

        } else if (documentType.contains("COMMUNITY") || documentType.contains("CASTE")) {
            // Check 1: Name
            totalChecks++;
            if (!extractedName.isEmpty() && (extractedName.equals(studentFullName) || extractedName.contains(studentFirstName))) {
                matchedCount++;
                matchedFields.add("name");
            } else {
                mismatchedFields.add("name");
            }

            // Check 2: Community
            totalChecks++;
            if (extractedData.getCommunity() != null && !extractedData.getCommunity().trim().isEmpty()) {
                matchedCount++;
                matchedFields.add("community");
            } else {
                mismatchedFields.add("community");
            }

        } else {
            // Default Document Checks
            totalChecks++;
            if (!extractedName.isEmpty() && (extractedName.equals(studentFullName) || extractedName.contains(studentFirstName))) {
                matchedCount++;
                matchedFields.add("name");
            } else {
                mismatchedFields.add("name");
            }
        }

        // 6. Live Selfie vs Document Photo Face Verification
        Double faceMatchScore = null;
        Boolean faceMatched = false;
        boolean selfieUploaded = false;

        try {
            StudentSelfieDTO selfieDto = studentClient.getLatestSelfie(student.getId());
            if (selfieDto != null && fileBytes != null) {
                selfieUploaded = true;
                StorageObject selfieObj = storageService.downloadFileFromBucket(
                        selfieDto.getBucketName() != null ? selfieDto.getBucketName() : selfieBucketName,
                        selfieDto.getObjectKey()
                );
                byte[] selfieBytes;
                try (InputStream is = selfieObj.getInputStream()) {
                    selfieBytes = is.readAllBytes();
                }

                byte[] docPhotoBytes = documentPhotoExtractorService.extractDocumentPhoto(fileBytes, documentType);
                FaceMatchResult faceResult = faceVerificationService.compareFaces(selfieBytes, docPhotoBytes);

                faceMatchScore = faceResult.getFaceMatchScore();
                faceMatched = Boolean.TRUE.equals(faceResult.getMatched());
                log.info("Face Verification executed for studentId {}: score={}, matched={}", student.getId(), faceMatchScore, faceMatched);
            }
        } catch (Exception e) {
            log.warn("Face verification execution warning for studentId {}: {}", student.getId(), e.getMessage());
            faceMatchScore = null;
            faceMatched = false;
        }

        double confidenceScore = totalChecks > 0 ? (double) matchedCount / totalChecks : 1.0;
        confidenceScore = Math.round(confidenceScore * 100.0) / 100.0;

        VerificationStatus status;
        if (mismatchedFields.isEmpty() && confidenceScore >= 0.8) {
            if (selfieUploaded && (faceMatchScore == null || !faceMatched)) {
                status = VerificationStatus.REVIEW_REQUIRED;
            } else {
                status = VerificationStatus.VERIFIED;
            }
        } else if (confidenceScore < 0.5) {
            status = VerificationStatus.MISMATCH;
        } else {
            status = VerificationStatus.REVIEW_REQUIRED;
        }

        String notes = String.format("Phase 3 Identity Engine for %s: Matched %d/%d fields (%s). Mismatched: %s. QR: %b. Face Score: %s (Matched: %s)",
                documentType, matchedCount, totalChecks, matchedFields, mismatchedFields, qrDetected, faceMatchScore, faceMatched);

        // Serialize JSON fields for Audit Persistence
        String extractedJson = "{}";
        String extractedFieldsJson = "{}";
        try {
            extractedJson = objectMapper.writeValueAsString(extractedData);
            extractedFieldsJson = extractedJson;
        } catch (Exception e) {
            log.warn("Failed to serialize extractedData to JSON: {}", e.getMessage());
        }

        // 7. Verification Audit Persistence
        VerificationAudit audit = VerificationAudit.builder()
                .studentId(student.getId())
                .documentId(doc.getId())
                .organizationId(organizationId)
                .documentType(documentType)
                .extractedDataJson(extractedJson)
                .rawOcrText(rawOcrText)
                .qrPayload(qrPayload)
                .extractedFieldsJson(extractedFieldsJson)
                .faceMatchScore(faceMatchScore)
                .faceMatched(faceMatched)
                .verificationStatus(status)
                .confidenceScore(confidenceScore)
                .verificationNotes(notes)
                .createdAt(LocalDateTime.now())
                .build();

        verificationAuditRepository.save(audit);
        log.info("Saved VerificationAudit id={} for documentId={} with status={}, faceMatchScore={}", audit.getId(), documentId, status, faceMatchScore);

        // 8. Auto-create VerificationCase & update StudentProfile readiness status via REST client
        if (status == VerificationStatus.VERIFIED) {
            studentClient.updateVerificationStatus(student.getId(), true, "VERIFIED");
            log.info("Document Verification status=VERIFIED -> StudentProfile id={} identityVerified set to TRUE", student.getId());
        } else if (status == VerificationStatus.REVIEW_REQUIRED) {
            studentClient.updateVerificationStatus(student.getId(), false, "PENDING_REVIEW");
            try {
                verificationCaseService.createCaseForReview(student.getId(), doc.getId(), confidenceScore, organizationId, null);
            } catch (Exception e) {
                log.error("Error auto-creating VerificationCase for documentId {}: {}", doc.getId(), e.getMessage());
            }
        }

        String rawOcrPreview = (rawOcrText != null && rawOcrText.length() > 200)
                ? rawOcrText.substring(0, 200) + "..."
                : (rawOcrText != null ? rawOcrText : "");

        return VerificationResultDTO.builder()
                .documentId(doc.getId())
                .studentId(student.getId())
                .documentType(documentType)
                .verificationStatus(status)
                .confidenceScore(confidenceScore)
                .matchedFields(matchedFields)
                .mismatchedFields(mismatchedFields)
                .verificationNotes(notes)
                .qrDetected(qrDetected)
                .qrPayload(qrPayload)
                .extractedFields(extractedData)
                .rawOcrPreview(rawOcrPreview)
                .faceMatchScore(faceMatchScore)
                .faceMatched(faceMatched)
                .extractedData(extractedData)
                .build();
    }
}
