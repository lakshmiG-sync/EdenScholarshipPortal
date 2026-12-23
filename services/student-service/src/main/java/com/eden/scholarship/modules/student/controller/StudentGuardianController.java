package com.eden.scholarship.modules.student.controller;

import com.eden.scholarship.modules.student.dto.StudentGuardianDTO;
import com.eden.scholarship.modules.student.service.StudentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/students/me/guardians")
@CrossOrigin(origins = "*")
@PreAuthorize("hasRole('STUDENT')")
public class StudentGuardianController {

    @Autowired
    private StudentService studentService;

    @GetMapping
    public ResponseEntity<List<StudentGuardianDTO>> getMyGuardians(Authentication authentication) {
        return ResponseEntity.ok(studentService.getGuardianList(authentication.getName()));
    }

    @PostMapping
    public ResponseEntity<StudentGuardianDTO> addGuardian(Authentication authentication, @RequestBody StudentGuardianDTO dto) {
        return ResponseEntity.ok(studentService.addGuardian(authentication.getName(), dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteGuardian(Authentication authentication, @PathVariable Long id) {
        studentService.deleteGuardian(authentication.getName(), id);
        return ResponseEntity.noContent().build();
    }
}
