package com.eden.scholarship.modules.ai.face;

import java.awt.image.BufferedImage;
import java.util.Optional;

public interface FaceDetectionService {

    /**
     * Detects face region from input image bytes.
     * Returns face BufferedImage if detected, or empty if no face is detected or engine is unavailable.
     */
    Optional<BufferedImage> detectFace(byte[] imageBytes);
}
