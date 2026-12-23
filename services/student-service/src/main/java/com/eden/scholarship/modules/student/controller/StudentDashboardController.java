package com.eden.scholarship.modules.student.controller;

import com.eden.scholarship.modules.student.dto.StudentDashboardDTO;
import com.eden.scholarship.modules.student.service.StudentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/students/me/dashboard")
@CrossOrigin(origins = "*")
@PreAuthorize("hasRole('STUDENT')")
public class StudentDashboardController {

    @Autowired
    private StudentService studentService;

    @GetMapping
    public ResponseEntity<StudentDashboardDTO> getMyDashboard(Authentication authentication) {
        return ResponseEntity.ok(studentService.getStudentDashboard(authentication.getName()));
    }
}
