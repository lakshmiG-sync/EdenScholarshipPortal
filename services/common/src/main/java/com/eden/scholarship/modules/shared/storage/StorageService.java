package com.eden.scholarship.modules.shared.storage;

import org.springframework.web.multipart.MultipartFile;
import java.io.InputStream;

public interface StorageService {

    void uploadFile(InputStream inputStream, String objectKey, String contentType, long fileSize);

    void uploadFile(MultipartFile file, String objectKey);

    void uploadFileToBucket(InputStream inputStream, String bucketName, String objectKey, String contentType, long fileSize);

    void uploadFileToBucket(MultipartFile file, String bucketName, String objectKey);

    StorageObject downloadFile(String objectKey);

    StorageObject downloadFileFromBucket(String bucketName, String objectKey);

    void deleteFile(String objectKey);

    String generateObjectKey(Long studentId, String documentType, String originalFileName);
}
