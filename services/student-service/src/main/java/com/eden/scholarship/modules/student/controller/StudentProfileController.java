package com.eden.scholarship.modules.student.controller;

import com.eden.scholarship.modules.student.dto.StudentProfileDTO;
import com.eden.scholarship.modules.student.dto.StudentVerificationStatusDTO;
import com.eden.scholarship.modules.student.service.StudentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/students/me")
@CrossOrigin(origins = "*")
@PreAuthorize("hasRole('STUDENT')")
public class StudentProfileController {

    @Autowired
    private StudentService studentService;

    @GetMapping("/profile")
    public ResponseEntity<StudentProfileDTO> getMyProfile(Authentication authentication) {
        return ResponseEntity.ok(studentService.getProfileByEmail(authentication.getName()));
    }

    @PutMapping("/profile")
    public ResponseEntity<StudentProfileDTO> updateMyProfile(Authentication authentication, @RequestBody StudentProfileDTO dto) {
        return ResponseEntity.ok(studentService.updateProfile(authentication.getName(), dto));
    }

    @GetMapping("/verification-status")
    public ResponseEntity<StudentVerificationStatusDTO> getMyVerificationStatus(Authentication authentication) {
        return ResponseEntity.ok(studentService.getVerificationStatusByEmail(authentication.getName()));
    }

    @PostMapping("/submit")
    public ResponseEntity<StudentProfileDTO> submitRegistration(Authentication authentication) {
        return ResponseEntity.ok(studentService.submitRegistration(authentication.getName()));
    }
}
