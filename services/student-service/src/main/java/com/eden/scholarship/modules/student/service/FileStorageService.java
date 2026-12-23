package com.eden.scholarship.modules.student.service;

import com.eden.scholarship.exception.ResourceNotFoundException;
import com.eden.scholarship.modules.shared.storage.StorageService;
import com.eden.scholarship.modules.student.entity.StudentDocument;
import com.eden.scholarship.modules.student.entity.StudentProfile;
import com.eden.scholarship.modules.student.repository.StudentDocumentRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
public class FileStorageService {

    private static final Logger log = LoggerFactory.getLogger(FileStorageService.class);

    @Autowired
    private StorageService storageService;

    @Autowired
    private StudentDocumentRepository studentDocumentRepository;

    @Autowired
    private StudentService studentService;

    @Value("${minio.bucket-name:student-documents}")
    private String documentBucketName;

    @Transactional
    public StudentDocument storeStudentDocument(String email, String category, String documentName, String documentType, MultipartFile file) {
        StudentProfile student = studentService.getProfileEntityByEmail(email);

        String originalFilename = file.getOriginalFilename() != null ? file.getOriginalFilename() : "document";
        String objectKey = "student-" + student.getId() + "/" + UUID.randomUUID() + "-" + originalFilename;

        try {
            storageService.uploadFile(file, objectKey);
            String docName = (documentName != null && !documentName.isBlank()) ? documentName : originalFilename;
            String docType = (documentType != null && !documentType.isBlank()) ? documentType : "GENERAL";

            StudentDocument doc = StudentDocument.builder()
                    .student(student)
                    .documentName(docName)
                    .documentType(docType)
                    .isRequired(true)
                    .isUploaded(true)
                    .filePath(objectKey)
                    .bucketName(documentBucketName)
                    .objectKey(objectKey)
                    .originalFileName(originalFilename)
                    .contentType(file.getContentType())
                    .fileSize(file.getSize())
                    .uploadedAt(LocalDateTime.now())
                    .uploadDate(LocalDateTime.now())
                    .uploader(student.getFirstName() + " " + student.getLastName())
                    .build();

            return studentDocumentRepository.save(doc);
        } catch (Exception e) {
            log.error("Failed to upload document to MinIO: {}", e.getMessage());
            throw new RuntimeException("Failed to upload document: " + e.getMessage());
        }
    }

    @Transactional
    public void deleteDocument(String email, Long id) {
        StudentProfile student = studentService.getProfileEntityByEmail(email);
        StudentDocument doc = studentDocumentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Document not found: " + id));

        if (!doc.getStudent().getId().equals(student.getId())) {
            throw new IllegalArgumentException("Unauthorized access to delete document.");
        }

        if (doc.getObjectKey() != null) {
            try {
                storageService.deleteFile(doc.getObjectKey());
            } catch (Exception e) {
                log.warn("Failed to delete object from MinIO: {}", e.getMessage());
            }
        }

        studentDocumentRepository.delete(doc);
    }
}
