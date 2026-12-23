package com.eden.scholarship.modules.student.controller;

import com.eden.scholarship.modules.shared.storage.StorageService;
import com.eden.scholarship.modules.student.dto.StudentSelfieDTO;
import com.eden.scholarship.modules.student.entity.StudentProfile;
import com.eden.scholarship.modules.student.entity.StudentSelfie;
import com.eden.scholarship.modules.student.repository.StudentSelfieRepository;
import com.eden.scholarship.modules.student.service.StudentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/student/selfie")
@CrossOrigin(origins = "*")
@PreAuthorize("hasRole('STUDENT')")
public class StudentSelfieController {

    private static final List<String> ALLOWED_IMAGE_TYPES = Arrays.asList(
            "image/jpeg", "image/png", "image/jpg"
    );

    @Autowired
    private StudentService studentService;

    @Autowired
    private StorageService storageService;

    @Autowired
    private StudentSelfieRepository studentSelfieRepository;

    @Value("${minio.selfie-bucket-name:student-selfies}")
    private String selfieBucketName;

    @PostMapping("/upload")
    public ResponseEntity<StudentSelfieDTO> uploadSelfie(
            Authentication authentication,
            @RequestParam("file") MultipartFile file
    ) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Selfie file cannot be empty.");
        }

        if (file.getSize() > 5 * 1024 * 1024) {
            throw new IllegalArgumentException("Selfie file size exceeds maximum allowed limit of 5MB.");
        }

        String contentType = file.getContentType();
        String originalFileName = StringUtils.cleanPath(file.getOriginalFilename() != null ? file.getOriginalFilename() : "selfie.jpg");
        String extension = "";
        int extIdx = originalFileName.lastIndexOf('.');
        if (extIdx > 0) {
            extension = originalFileName.substring(extIdx + 1).toLowerCase();
        }

        List<String> allowedExts = Arrays.asList("jpg", "jpeg", "png");
        if (!allowedExts.contains(extension) && (contentType == null || !ALLOWED_IMAGE_TYPES.contains(contentType))) {
            throw new IllegalArgumentException("Invalid file format. Only JPG, JPEG, and PNG image files are allowed.");
        }

        StudentProfile student = studentService.getProfileEntityByEmail(authentication.getName());

        String uuid = UUID.randomUUID().toString();
        String ext = !extension.isEmpty() ? extension : "jpg";
        String objectKey = String.format("students/%d/selfie/%s.%s", student.getId(), uuid, ext);

        storageService.uploadFileToBucket(file, selfieBucketName, objectKey);

        StudentSelfie selfie = StudentSelfie.builder()
                .student(student)
                .bucketName(selfieBucketName)
                .objectKey(objectKey)
                .originalFileName(originalFileName)
                .contentType(contentType != null ? contentType : "image/jpeg")
                .fileSize(file.getSize())
                .uploadedAt(LocalDateTime.now())
                .build();

        selfie = studentSelfieRepository.save(selfie);

        StudentSelfieDTO dto = StudentSelfieDTO.builder()
                .id(selfie.getId())
                .studentId(student.getId())
                .bucketName(selfie.getBucketName())
                .objectKey(selfie.getObjectKey())
                .originalFileName(selfie.getOriginalFileName())
                .contentType(selfie.getContentType())
                .fileSize(selfie.getFileSize())
                .uploadedAt(selfie.getUploadedAt())
                .build();

        return ResponseEntity.ok(dto);
    }
}
