package com.eden.scholarship.modules.ai.face;

import java.awt.image.BufferedImage;

public interface FaceEmbeddingService {

    /**
     * Extracts facial feature embedding vector from detected face image.
     * Returns float[] embedding vector or null if engine is unavailable.
     */
    float[] extractEmbedding(BufferedImage faceImage);

    /**
     * Calculates similarity score (e.g. cosine distance) between two embedding vectors.
     * Returns double score [0.0 to 1.0].
     */
    double calculateSimilarity(float[] vector1, float[] vector2);
}
