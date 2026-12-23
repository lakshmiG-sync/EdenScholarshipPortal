package com.eden.scholarship.modules.ai.controller;

import com.eden.scholarship.modules.ai.dto.VerificationResultDTO;
import com.eden.scholarship.modules.ai.service.DocumentVerificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/student-documents")
@CrossOrigin(origins = "*")
public class DocumentVerificationController {

    @Autowired
    private DocumentVerificationService documentVerificationService;

    @PostMapping("/{documentId}/verify")
    @PreAuthorize("hasAnyRole('STUDENT', 'STUDENT_ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<VerificationResultDTO> verifyDocument(@PathVariable Long documentId) {
        VerificationResultDTO result = documentVerificationService.verifyDocument(documentId);
        return ResponseEntity.ok(result);
    }
}
