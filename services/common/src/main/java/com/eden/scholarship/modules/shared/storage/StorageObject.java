package com.eden.scholarship.modules.shared.storage;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.InputStream;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StorageObject {

    private String bucketName;
    private String objectKey;
    private String originalFileName;
    private String contentType;
    private long fileSize;
    private InputStream inputStream;
}
