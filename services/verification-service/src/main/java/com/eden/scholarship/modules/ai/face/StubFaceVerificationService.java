package com.eden.scholarship.modules.ai.face;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Primary;
import org.springframework.stereotype.Service;

import java.io.InputStream;

@Service
public class StubFaceVerificationService implements FaceVerificationService {

    private static final Logger log = LoggerFactory.getLogger(StubFaceVerificationService.class);

    @Autowired
    private FaceDetectionService faceDetectionService;

    @Autowired
    private FaceEmbeddingService faceEmbeddingService;

    @Override
    public FaceMatchResult compareFaces(InputStream selfieStream, InputStream documentPhotoStream) {
        log.info("StubFaceVerificationService: Real face recognition model is NOT_IMPLEMENTED.");
        return FaceMatchResult.builder()
                .faceMatchScore(null)
                .matched(false)
                .notes("NOT_IMPLEMENTED: Real face recognition model is not plugged in.")
                .build();
    }

    @Override
    public FaceMatchResult compareFaces(byte[] selfieBytes, byte[] documentPhotoBytes) {
        log.info("StubFaceVerificationService: Real face recognition model is NOT_IMPLEMENTED.");
        return FaceMatchResult.builder()
                .faceMatchScore(null)
                .matched(false)
                .notes("NOT_IMPLEMENTED: Real face recognition model is not plugged in.")
                .build();
    }
}
