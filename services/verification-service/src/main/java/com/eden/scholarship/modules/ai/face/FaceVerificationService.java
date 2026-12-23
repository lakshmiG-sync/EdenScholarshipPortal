package com.eden.scholarship.modules.ai.face;

import java.io.InputStream;

public interface FaceVerificationService {

    FaceMatchResult compareFaces(InputStream selfieStream, InputStream documentPhotoStream);

    FaceMatchResult compareFaces(byte[] selfieBytes, byte[] documentPhotoBytes);
}
