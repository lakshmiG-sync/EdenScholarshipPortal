package com.eden.scholarship.modules.ai.verifier;

import com.eden.scholarship.modules.ai.dto.ExtractedDocumentDataDTO;
import com.eden.scholarship.modules.student.entity.StudentProfile;
import net.sourceforge.tess4j.Tesseract;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.rendering.PDFRenderer;
import org.apache.pdfbox.text.PDFTextStripper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.annotation.Primary;
import org.springframework.stereotype.Service;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.InputStream;

@Service
@Primary
public class TesseractOcrExtractionService implements OcrExtractionService {

    private static final Logger log = LoggerFactory.getLogger(TesseractOcrExtractionService.class);

    @Override
    public ExtractedDocumentDataDTO extractText(InputStream inputStream, String documentType, StudentProfile studentProfile) {
        String rawOcrText = extractRawText(inputStream, documentType);

        return ExtractedDocumentDataDTO.builder()
                .documentType(documentType)
                .rawText(rawOcrText)
                .build();
    }

    public String extractRawText(InputStream inputStream, String documentType) {
        if (inputStream == null) return "";
        try {
            byte[] bytes = inputStream.readAllBytes();
            StringBuilder textBuilder = new StringBuilder();

            // 1. Attempt PDFTextStripper for PDF documents (Fast & Precise text extraction)
            try (PDDocument pdfDocument = PDDocument.load(new ByteArrayInputStream(bytes))) {
                PDFTextStripper stripper = new PDFTextStripper();
                String pdfText = stripper.getText(pdfDocument);
                if (pdfText != null && !pdfText.trim().isEmpty()) {
                    textBuilder.append(pdfText.trim());
                    log.info("Extracted {} characters directly from PDF text layer for documentType={}", pdfText.length(), documentType);
                    return textBuilder.toString();
                }

                // If PDF is image/raster scan, render pages to BufferedImage for Tesseract OCR
                PDFRenderer renderer = new PDFRenderer(pdfDocument);
                int maxPages = Math.min(pdfDocument.getNumberOfPages(), 3);
                for (int page = 0; page < maxPages; page++) {
                    BufferedImage pageImg = renderer.renderImageWithDPI(page, 300);
                    String ocrResult = performTesseractOcr(pageImg);
                    if (ocrResult != null && !ocrResult.trim().isEmpty()) {
                        textBuilder.append("\n--- Page ").append(page + 1).append(" OCR ---\n").append(ocrResult);
                    }
                }
                if (textBuilder.length() > 0) {
                    return textBuilder.toString().trim();
                }
            } catch (Exception ignored) {}

            // 2. Attempt ImageIO read for JPG / JPEG / PNG raster images
            try {
                BufferedImage image = ImageIO.read(new ByteArrayInputStream(bytes));
                if (image != null) {
                    String ocrResult = performTesseractOcr(image);
                    if (ocrResult != null && !ocrResult.trim().isEmpty()) {
                        return ocrResult.trim();
                    }
                }
            } catch (Exception ignored) {}

            return textBuilder.toString().trim();

        } catch (Exception e) {
            log.warn("OCR Text Extraction Warning for documentType={}: {}", documentType, e.getMessage());
            return "";
        }
    }

    private String performTesseractOcr(BufferedImage image) {
        if (image == null) return null;
        try {
            Tesseract tesseract = new Tesseract();
            tesseract.setLanguage("eng");
            // Perform OCR on BufferedImage
            return tesseract.doOCR(image);
        } catch (Throwable t) {
            log.debug("Tesseract OCR native engine notice: {}", t.getMessage());
            return null;
        }
    }
}
