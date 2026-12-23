package com.eden.scholarship.modules.ai.verifier;

import com.eden.scholarship.modules.ai.dto.ExtractedDocumentDataDTO;
import com.eden.scholarship.modules.student.entity.StudentProfile;

import java.io.InputStream;

public interface QrExtractionService {

    ExtractedDocumentDataDTO extractQrData(InputStream inputStream, String documentType, StudentProfile studentProfile);
}
