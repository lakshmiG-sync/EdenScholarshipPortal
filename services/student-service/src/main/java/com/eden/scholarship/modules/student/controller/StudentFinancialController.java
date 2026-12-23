package com.eden.scholarship.modules.student.controller;

import com.eden.scholarship.modules.student.dto.StudentFinancialDetailsDTO;
import com.eden.scholarship.modules.student.service.StudentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/students/me/financial")
@CrossOrigin(origins = "*")
@PreAuthorize("hasRole('STUDENT')")
public class StudentFinancialController {

    @Autowired
    private StudentService studentService;

    @GetMapping
    public ResponseEntity<StudentFinancialDetailsDTO> getMyFinancialDetails(Authentication authentication) {
        return ResponseEntity.ok(studentService.getFinancialDetails(authentication.getName()));
    }

    @PutMapping
    public ResponseEntity<StudentFinancialDetailsDTO> updateFinancialDetails(Authentication authentication, @RequestBody StudentFinancialDetailsDTO dto) {
        return ResponseEntity.ok(studentService.updateFinancialDetails(authentication.getName(), dto));
    }
}
