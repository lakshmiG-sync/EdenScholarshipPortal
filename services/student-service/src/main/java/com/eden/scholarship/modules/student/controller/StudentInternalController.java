package com.eden.scholarship.modules.student.controller;

import com.eden.scholarship.modules.student.dto.StudentDocumentDTO;
import com.eden.scholarship.modules.student.dto.StudentFinancialDetailsDTO;
import com.eden.scholarship.modules.student.dto.StudentProfileDTO;
import com.eden.scholarship.modules.student.dto.StudentSelfieDTO;
import com.eden.scholarship.modules.student.entity.StudentDocument;
import com.eden.scholarship.modules.student.entity.StudentProfile;
import com.eden.scholarship.modules.student.entity.StudentSelfie;
import com.eden.scholarship.modules.student.repository.StudentDocumentRepository;
import com.eden.scholarship.modules.student.repository.StudentProfileRepository;
import com.eden.scholarship.modules.student.repository.StudentSelfieRepository;
import com.eden.scholarship.modules.student.service.StudentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@CrossOrigin(origins = "*")
public class StudentInternalController {

    @Autowired
    private StudentService studentService;

    @Autowired
    private StudentProfileRepository studentProfileRepository;

    @Autowired
    private StudentDocumentRepository studentDocumentRepository;

    @Autowired
    private StudentSelfieRepository studentSelfieRepository;

    @GetMapping("/api/students/internal/{id}")
    public ResponseEntity<StudentProfileDTO> getStudentInternal(@PathVariable("id") Long id) {
        return studentProfileRepository.findById(id)
                .map(p -> ResponseEntity.ok(studentService.mapProfileToDTO(p)))
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/api/student-documents/internal/{id}")
    public ResponseEntity<StudentDocumentDTO> getDocumentInternal(@PathVariable("id") Long id) {
        return studentDocumentRepository.findById(id)
                .map(d -> ResponseEntity.ok(studentService.mapDocumentToDTO(d)))
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/api/student-documents/internal/student/{studentId}")
    public ResponseEntity<List<StudentDocumentDTO>> getDocumentsByStudentInternal(@PathVariable("studentId") Long studentId) {
        List<StudentDocumentDTO> docs = studentDocumentRepository.findByStudentId(studentId).stream()
                .map(studentService::mapDocumentToDTO)
                .collect(java.util.stream.Collectors.toList());
        return ResponseEntity.ok(docs);
    }

    @GetMapping("/api/students/internal/{id}/financials")
    public ResponseEntity<StudentFinancialDetailsDTO> getFinancialsInternal(@PathVariable("id") Long id) {
        Optional<StudentProfile> p = studentProfileRepository.findById(id);
        if (p.isPresent()) {
            return ResponseEntity.ok(studentService.getFinancialDetails(p.get().getEmail()));
        }
        return ResponseEntity.notFound().build();
    }

    @GetMapping("/api/students/internal/{id}/selfie")
    public ResponseEntity<StudentSelfieDTO> getSelfieInternal(@PathVariable("id") Long id) {
        Optional<StudentSelfie> s = studentSelfieRepository.findTopByStudentIdOrderByIdDesc(id);
        if (s.isPresent()) {
            StudentSelfie selfie = s.get();
            StudentSelfieDTO dto = StudentSelfieDTO.builder()
                    .id(selfie.getId())
                    .studentId(selfie.getStudent().getId())
                    .bucketName(selfie.getBucketName())
                    .objectKey(selfie.getObjectKey())
                    .build();
            return ResponseEntity.ok(dto);
        }
        return ResponseEntity.notFound().build();
    }

    @PutMapping("/api/students/internal/{id}/verification-status")
    public ResponseEntity<Void> updateVerificationStatus(@PathVariable("id") Long id, @RequestBody Map<String, Object> body) {
        Optional<StudentProfile> p = studentProfileRepository.findById(id);
        if (p.isPresent()) {
            StudentProfile profile = p.get();
            if (body.containsKey("identityVerified")) {
                profile.setIdentityVerified(Boolean.TRUE.equals(body.get("identityVerified")));
            }
            if (body.containsKey("verificationReadinessStatus")) {
                profile.setVerificationReadinessStatus((String) body.get("verificationReadinessStatus"));
            }
            studentProfileRepository.save(profile);
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.notFound().build();
    }

    @PostMapping("/api/students/internal/init")
    public ResponseEntity<StudentProfileDTO> initStudentProfile(@RequestBody Map<String, Object> body) {
        Long userId = Long.valueOf(body.get("userId").toString());
        String email = (String) body.get("email");
        String firstName = (String) body.get("firstName");
        String lastName = (String) body.get("lastName");
        String phone = (String) body.get("phone");
        String aadhaarNumber = (String) body.get("aadhaarNumber");

        StudentProfile profile = studentProfileRepository.findByEmail(email)
                .orElse(StudentProfile.builder()
                        .userId(userId)
                        .email(email)
                        .firstName(firstName != null ? firstName : "")
                        .lastName(lastName != null ? lastName : "")
                        .phone(phone)
                        .aadhaarNumber(aadhaarNumber)
                        .registrationStatus("DRAFT")
                        .build());

        StudentProfile saved = studentProfileRepository.save(profile);
        return ResponseEntity.ok(studentService.mapProfileToDTO(saved));
    }
}
