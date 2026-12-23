package com.eden.scholarship.modules.student.controller;

import com.eden.scholarship.modules.student.dto.StudentDocumentDTO;
import com.eden.scholarship.modules.student.entity.StudentDocument;
import com.eden.scholarship.modules.student.service.FileStorageService;
import com.eden.scholarship.modules.student.service.StudentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/students/me/documents")
@CrossOrigin(origins = "*")
@PreAuthorize("hasRole('STUDENT')")
public class StudentDocumentController {

    @Autowired
    private StudentService studentService;

    @Autowired
    private FileStorageService fileStorageService;

    @GetMapping
    public ResponseEntity<List<StudentDocumentDTO>> getMyDocuments(Authentication authentication) {
        return ResponseEntity.ok(studentService.getDocuments(authentication.getName()));
    }

    @PostMapping
    public ResponseEntity<StudentDocumentDTO> uploadDocument(
            Authentication authentication,
            @RequestParam(value = "category", required = false) String category,
            @RequestParam("documentType") String documentType,
            @RequestParam(value = "documentName", required = false) String documentName,
            @RequestParam("file") MultipartFile file
    ) {
        StudentDocument doc = fileStorageService.storeStudentDocument(authentication.getName(), category, documentName, documentType, file);
        StudentDocumentDTO dto = StudentDocumentDTO.builder()
                .id(doc.getId())
                .studentId(doc.getStudent().getId())
                .documentName(doc.getDocumentName())
                .documentType(doc.getDocumentType())
                .isRequired(doc.getIsRequired())
                .isUploaded(doc.getIsUploaded())
                .filePath(doc.getFilePath())
                .bucketName(doc.getBucketName())
                .objectKey(doc.getObjectKey())
                .originalFileName(doc.getOriginalFileName())
                .contentType(doc.getContentType())
                .fileSize(doc.getFileSize())
                .uploadedAt(doc.getUploadedAt())
                .uploadDate(doc.getUploadDate())
                .uploader(doc.getUploader())
                .build();
        return ResponseEntity.ok(dto);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteDocument(Authentication authentication, @PathVariable Long id) {
        fileStorageService.deleteDocument(authentication.getName(), id);
        return ResponseEntity.noContent().build();
    }
}
