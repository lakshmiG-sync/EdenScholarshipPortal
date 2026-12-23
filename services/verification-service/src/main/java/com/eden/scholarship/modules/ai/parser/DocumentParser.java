package com.eden.scholarship.modules.ai.parser;

import com.eden.scholarship.modules.ai.dto.ExtractedDocumentDataDTO;
import com.eden.scholarship.modules.student.entity.StudentProfile;

public interface DocumentParser {

    boolean supports(String documentType);

    ExtractedDocumentDataDTO parse(String rawText, String qrPayload, StudentProfile student);
}
