package com.eden.scholarship.modules.ai.face;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.awt.image.BufferedImage;

@Service
public class StubFaceEmbeddingService implements FaceEmbeddingService {

    private static final Logger log = LoggerFactory.getLogger(StubFaceEmbeddingService.class);

    @Override
    public float[] extractEmbedding(BufferedImage faceImage) {
        log.info("FaceEmbeddingService stub: Real face embedding model is NOT_IMPLEMENTED.");
        return null;
    }

    @Override
    public double calculateSimilarity(float[] vector1, float[] vector2) {
        log.info("FaceEmbeddingService stub: Similarity calculation is NOT_IMPLEMENTED.");
        return 0.0;
    }
}
