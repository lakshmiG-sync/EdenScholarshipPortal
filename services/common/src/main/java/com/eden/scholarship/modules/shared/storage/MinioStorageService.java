package com.eden.scholarship.modules.shared.storage;

import io.minio.*;
import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

@Service
public class MinioStorageService implements StorageService {

    private static final Logger log = LoggerFactory.getLogger(MinioStorageService.class);
    private static final String LOCAL_STORAGE_DIR = "uploads";

    @Autowired
    private MinioClient minioClient;

    @Value("${minio.bucket-name:student-documents}")
    private String bucketName;

    @Value("${minio.selfie-bucket-name:student-selfies}")
    private String selfieBucketName;

    @PostConstruct
    public void initBucket() {
        initBucketByName(bucketName);
        initBucketByName(selfieBucketName);
    }

    private void initBucketByName(String targetBucket) {
        try {
            boolean found = minioClient.bucketExists(BucketExistsArgs.builder().bucket(targetBucket).build());
            if (!found) {
                minioClient.makeBucket(MakeBucketArgs.builder().bucket(targetBucket).build());
                log.info("MinIO bucket '{}' created successfully.", targetBucket);
            } else {
                log.info("MinIO bucket '{}' already exists.", targetBucket);
            }
        } catch (Exception e) {
            log.warn("MinIO bucket check/creation deferred or server offline for '{}': {}. Local storage fallback ready.", targetBucket, e.getMessage());
        }
    }

    private void saveToLocalStorage(byte[] contentBytes, String targetBucket, String objectKey) {
        try {
            File targetFile = new File(LOCAL_STORAGE_DIR + File.separator + targetBucket + File.separator + objectKey);
            targetFile.getParentFile().mkdirs();
            Files.copy(new ByteArrayInputStream(contentBytes), targetFile.toPath(), StandardCopyOption.REPLACE_EXISTING);
            log.info("[LOCAL DISK STORAGE FALLBACK] File successfully saved to: {}", targetFile.getAbsolutePath());
        } catch (Exception e) {
            log.error("[LOCAL DISK STORAGE FALLBACK] Failed to save file locally: {}", e.getMessage(), e);
            throw new RuntimeException("Storage Error: Failed to save file locally: " + e.getMessage(), e);
        }
    }

    @Override
    public void uploadFile(InputStream inputStream, String objectKey, String contentType, long fileSize) {
        uploadFileToBucket(inputStream, bucketName, objectKey, contentType, fileSize);
    }

    @Override
    public void uploadFile(MultipartFile file, String objectKey) {
        uploadFileToBucket(file, bucketName, objectKey);
    }

    @Override
    public void uploadFileToBucket(InputStream inputStream, String targetBucket, String objectKey, String contentType, long fileSize) {
        byte[] contentBytes;
        try {
            contentBytes = inputStream.readAllBytes();
        } catch (Exception e) {
            throw new RuntimeException("Could not read file input stream: " + e.getMessage(), e);
        }

        try {
            initBucketByName(targetBucket);
            minioClient.putObject(
                    PutObjectArgs.builder()
                            .bucket(targetBucket)
                            .object(objectKey)
                            .stream(new ByteArrayInputStream(contentBytes), contentBytes.length, -1)
                            .contentType(contentType != null ? contentType : "application/octet-stream")
                            .build()
            );
            log.info("Uploaded object to MinIO bucket '{}' with key '{}'", targetBucket, objectKey);
        } catch (Exception e) {
            log.warn("MinIO upload failed for bucket '{}' key '{}': {}. Saving to local disk storage fallback...", targetBucket, objectKey, e.getMessage());
            saveToLocalStorage(contentBytes, targetBucket, objectKey);
        }
    }

    @Override
    public void uploadFileToBucket(MultipartFile file, String targetBucket, String objectKey) {
        try (InputStream is = file.getInputStream()) {
            uploadFileToBucket(is, targetBucket, objectKey, file.getContentType(), file.getSize());
        } catch (Exception e) {
            throw new RuntimeException("Could not read file input stream: " + e.getMessage(), e);
        }
    }

    @Override
    public StorageObject downloadFileFromBucket(String targetBucket, String objectKey) {
        try {
            InputStream is = minioClient.getObject(
                    GetObjectArgs.builder()
                            .bucket(targetBucket)
                            .object(objectKey)
                            .build()
            );

            StatObjectResponse stat = minioClient.statObject(
                    StatObjectArgs.builder()
                            .bucket(targetBucket)
                            .object(objectKey)
                            .build()
            );

            String filename = objectKey.contains("-") ? objectKey.substring(objectKey.indexOf("-") + 1) : objectKey;

            return StorageObject.builder()
                    .bucketName(targetBucket)
                    .objectKey(objectKey)
                    .originalFileName(filename)
                    .contentType(stat.contentType())
                    .fileSize(stat.size())
                    .inputStream(is)
                    .build();
        } catch (Exception e) {
            log.warn("MinIO download failed for bucket '{}' key '{}': {}. Reading from local disk storage fallback...", targetBucket, objectKey, e.getMessage());
            File localFile = new File(LOCAL_STORAGE_DIR + File.separator + targetBucket + File.separator + objectKey);
            if (localFile.exists()) {
                try {
                    String filename = objectKey.contains("-") ? objectKey.substring(objectKey.indexOf("-") + 1) : objectKey;
                    return StorageObject.builder()
                            .bucketName(targetBucket)
                            .objectKey(objectKey)
                            .originalFileName(filename)
                            .contentType("application/octet-stream")
                            .fileSize(localFile.length())
                            .inputStream(new FileInputStream(localFile))
                            .build();
                } catch (Exception ex) {
                    throw new RuntimeException("Local File Read Error: " + ex.getMessage(), ex);
                }
            }
            throw new RuntimeException("Storage Error: File not found in MinIO or local storage for key: " + objectKey, e);
        }
    }

    @Override
    public StorageObject downloadFile(String objectKey) {
        return downloadFileFromBucket(bucketName, objectKey);
    }

    @Override
    public void deleteFile(String objectKey) {
        if (objectKey == null || objectKey.trim().isEmpty()) return;
        try {
            minioClient.removeObject(
                    RemoveObjectArgs.builder()
                            .bucket(bucketName)
                            .object(objectKey)
                            .build()
            );
            log.info("Deleted object from MinIO bucket '{}' with key '{}'", bucketName, objectKey);
        } catch (Exception e) {
            log.warn("MinIO delete failed for object key '{}': {}", objectKey, e.getMessage());
        }

        // Delete from local storage fallback if present
        File localFile = new File(LOCAL_STORAGE_DIR + File.separator + bucketName + File.separator + objectKey);
        if (localFile.exists()) {
            localFile.delete();
        }
    }

    @Override
    public String generateObjectKey(Long studentId, String documentType, String originalFileName) {
        String cleanName = StringUtils.cleanPath(originalFileName != null ? originalFileName : "document");
        cleanName = cleanName.replaceAll("[^a-zA-Z0-9._-]", "_");
        String docType = (documentType != null && !documentType.trim().isEmpty())
                ? documentType.trim().toUpperCase().replaceAll("[^A-Z0-9_]", "_")
                : "GENERAL";
        String uuid = UUID.randomUUID().toString();

        return String.format("students/%d/%s/%s-%s", studentId, docType, uuid, cleanName);
    }
}
