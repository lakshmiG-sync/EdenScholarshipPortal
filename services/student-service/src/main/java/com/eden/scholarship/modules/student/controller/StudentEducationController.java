package com.eden.scholarship.modules.student.controller;

import com.eden.scholarship.modules.student.dto.StudentEducationDTO;
import com.eden.scholarship.modules.student.service.StudentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/students/me/education")
@CrossOrigin(origins = "*")
@PreAuthorize("hasRole('STUDENT')")
public class StudentEducationController {

    @Autowired
    private StudentService studentService;

    @GetMapping
    public ResponseEntity<List<StudentEducationDTO>> getMyEducation(Authentication authentication) {
        return ResponseEntity.ok(studentService.getEducationList(authentication.getName()));
    }

    @PostMapping
    public ResponseEntity<StudentEducationDTO> addEducation(Authentication authentication, @RequestBody StudentEducationDTO dto) {
        return ResponseEntity.ok(studentService.addEducation(authentication.getName(), dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<StudentEducationDTO> updateEducation(Authentication authentication, @PathVariable Long id, @RequestBody StudentEducationDTO dto) {
        return ResponseEntity.ok(studentService.updateEducation(authentication.getName(), id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteEducation(Authentication authentication, @PathVariable Long id) {
        studentService.deleteEducation(authentication.getName(), id);
        return ResponseEntity.noContent().build();
    }
}
