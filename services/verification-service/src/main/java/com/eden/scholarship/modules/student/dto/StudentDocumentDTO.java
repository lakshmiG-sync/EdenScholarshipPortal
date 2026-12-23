package com.eden.scholarship.modules.student.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StudentDocumentDTO {

    private Long id;
    private Long studentId;
    private String documentName;
    private String documentType;
    private Boolean isRequired;
    private Boolean isUploaded;
    private String filePath;
    private String bucketName;
    private String objectKey;
    private String originalFileName;
    private String contentType;
    private Long fileSize;
    private LocalDateTime uploadedAt;
    private LocalDateTime uploadDate;
    private String uploader;
}
