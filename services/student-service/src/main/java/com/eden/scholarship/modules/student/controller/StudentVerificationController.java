package com.eden.scholarship.modules.student.controller;

import com.eden.scholarship.modules.student.dto.StudentProfileDTO;
import com.eden.scholarship.modules.student.dto.StudentVerificationDTO;
import com.eden.scholarship.modules.student.service.StudentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/students/me")
@CrossOrigin(origins = "*")
@PreAuthorize("hasRole('STUDENT')")
public class StudentVerificationController {

    @Autowired
    private StudentService studentService;

    @GetMapping("/verifications")
    public ResponseEntity<List<StudentVerificationDTO>> getMyVerifications(Authentication authentication) {
        return ResponseEntity.ok(studentService.getVerifications(authentication.getName()));
    }

    @PostMapping("/submit-registration")
    public ResponseEntity<StudentProfileDTO> submitRegistration(Authentication authentication) {
        return ResponseEntity.ok(studentService.submitRegistration(authentication.getName()));
    }
}
