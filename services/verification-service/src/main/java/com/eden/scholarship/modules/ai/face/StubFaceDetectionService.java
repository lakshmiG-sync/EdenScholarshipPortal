package com.eden.scholarship.modules.ai.face;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.awt.image.BufferedImage;
import java.util.Optional;

@Service
public class StubFaceDetectionService implements FaceDetectionService {

    private static final Logger log = LoggerFactory.getLogger(StubFaceDetectionService.class);

    @Override
    public Optional<BufferedImage> detectFace(byte[] imageBytes) {
        log.info("FaceDetectionService stub: Real face detection engine is NOT_IMPLEMENTED.");
        return Optional.empty();
    }
}
