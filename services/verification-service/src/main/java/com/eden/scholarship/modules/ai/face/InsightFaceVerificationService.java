package com.eden.scholarship.modules.ai.face;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Primary;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.HttpStatusCodeException;
import org.springframework.web.client.RestTemplate;

import java.io.InputStream;

@Service
@Primary
public class InsightFaceVerificationService implements FaceVerificationService {

    private static final Logger log = LoggerFactory.getLogger(InsightFaceVerificationService.class);

    @Value("${face-verification.service.url:http://localhost:8000/verify-face}")
    private String faceServiceUrl;

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Override
    public FaceMatchResult compareFaces(InputStream selfieStream, InputStream documentPhotoStream) {
        try {
            byte[] selfieBytes = selfieStream != null ? selfieStream.readAllBytes() : null;
            byte[] docBytes = documentPhotoStream != null ? documentPhotoStream.readAllBytes() : null;
            return compareFaces(selfieBytes, docBytes);
        } catch (Exception e) {
            log.error("Error reading face image streams: {}", e.getMessage());
            return FaceMatchResult.builder()
                    .faceMatchScore(null)
                    .matched(false)
                    .notes("Input stream reading error: " + e.getMessage())
                    .build();
        }
    }

    @Override
    public FaceMatchResult compareFaces(byte[] selfieBytes, byte[] documentPhotoBytes) {
        if (selfieBytes == null || selfieBytes.length == 0) {
            return FaceMatchResult.builder()
                    .faceMatchScore(null)
                    .matched(false)
                    .notes("Missing selfie image.")
                    .build();
        }

        if (documentPhotoBytes == null || documentPhotoBytes.length == 0) {
            return FaceMatchResult.builder()
                    .faceMatchScore(null)
                    .matched(false)
                    .notes("Missing document photo image.")
                    .build();
        }

        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.MULTIPART_FORM_DATA);

            MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
            body.add("selfie", new NamedByteArrayResource(selfieBytes, "selfie.jpg"));
            body.add("documentPhoto", new NamedByteArrayResource(documentPhotoBytes, "documentPhoto.jpg"));

            HttpEntity<MultiValueMap<String, Object>> requestEntity = new HttpEntity<>(body, headers);

            log.info("Sending real face verification request to FastAPI microservice: {}", faceServiceUrl);
            ResponseEntity<String> response = restTemplate.postForEntity(faceServiceUrl, requestEntity, String.class);

            if (response.getStatusCode() == HttpStatus.OK && response.getBody() != null) {
                JsonNode root = objectMapper.readTree(response.getBody());
                Double score = root.has("score") ? root.get("score").asDouble() : null;
                Boolean matched = root.has("matched") ? root.get("matched").asBoolean() : false;

                log.info("FastAPI InsightFace Match Result -> score: {}, matched: {}", score, matched);

                return FaceMatchResult.builder()
                        .faceMatchScore(score)
                        .matched(matched)
                        .notes(String.format("FastAPI InsightFace Microservice: score=%.4f, matched=%b", score, matched))
                        .build();
            } else {
                return FaceMatchResult.builder()
                        .faceMatchScore(null)
                        .matched(false)
                        .notes("FastAPI Service returned non-200 status: " + response.getStatusCode())
                        .build();
            }

        } catch (HttpStatusCodeException ex) {
            String errorBody = ex.getResponseBodyAsString();
            log.warn("FastAPI Service HTTP Error {}: {}", ex.getStatusCode(), errorBody);
            String code = "SERVICE_ERROR";
            String message = ex.getMessage();
            try {
                JsonNode errJson = objectMapper.readTree(errorBody);
                if (errJson.has("detail") && errJson.get("detail").isObject()) {
                    JsonNode detailNode = errJson.get("detail");
                    code = detailNode.has("code") ? detailNode.get("code").asText() : code;
                    message = detailNode.has("message") ? detailNode.get("message").asText() : message;
                }
            } catch (Exception ignored) {}

            return FaceMatchResult.builder()
                    .faceMatchScore(null)
                    .matched(false)
                    .notes(String.format("FastAPI InsightFace Exception [%s]: %s", code, message))
                    .build();

        } catch (Exception e) {
            log.error("Failed to connect to FastAPI Face Service at {}: {}", faceServiceUrl, e.getMessage());
            return FaceMatchResult.builder()
                    .faceMatchScore(null)
                    .matched(false)
                    .notes("FastAPI Service Unavailable: " + e.getMessage())
                    .build();
        }
    }

    private static class NamedByteArrayResource extends ByteArrayResource {
        private final String filename;

        public NamedByteArrayResource(byte[] byteArray, String filename) {
            super(byteArray);
            this.filename = filename;
        }

        @Override
        public String getFilename() {
            return this.filename;
        }
    }
}
