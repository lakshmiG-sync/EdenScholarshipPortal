package com.eden.scholarship.modules.ai.verifier;

import com.eden.scholarship.modules.ai.dto.ExtractedDocumentDataDTO;
import com.eden.scholarship.modules.student.entity.StudentProfile;
import com.google.zxing.*;
import com.google.zxing.client.j2se.BufferedImageLuminanceSource;
import com.google.zxing.common.HybridBinarizer;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.rendering.PDFRenderer;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.annotation.Primary;
import org.springframework.stereotype.Service;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.util.*;

@Service
@Primary
public class ZxingQrExtractionService implements QrExtractionService {

    private static final Logger log = LoggerFactory.getLogger(ZxingQrExtractionService.class);

    @Override
    public ExtractedDocumentDataDTO extractQrData(InputStream inputStream, String documentType, StudentProfile studentProfile) {
        String qrPayload = null;
        try {
            byte[] bytes = inputStream.readAllBytes();
            List<BufferedImage> images = loadImages(bytes);

            for (BufferedImage img : images) {
                qrPayload = decodeQrCodeFromImage(img);
                if (qrPayload != null && !qrPayload.trim().isEmpty()) {
                    log.info("Successfully detected & decoded QR code for documentType={}", documentType);
                    break;
                }
            }
        } catch (Exception e) {
            log.warn("QR extraction error for documentType={}: {}", documentType, e.getMessage());
        }

        return ExtractedDocumentDataDTO.builder()
                .documentType(documentType)
                .rawText(qrPayload)
                .build();
    }

    public String extractRawQrPayload(InputStream inputStream) {
        try {
            byte[] bytes = inputStream.readAllBytes();
            List<BufferedImage> images = loadImages(bytes);
            for (BufferedImage img : images) {
                String qr = decodeQrCodeFromImage(img);
                if (qr != null && !qr.trim().isEmpty()) {
                    return qr;
                }
            }
        } catch (Exception e) {
            log.warn("Raw QR payload extraction error: {}", e.getMessage());
        }
        return null;
    }

    private List<BufferedImage> loadImages(byte[] bytes) {
        List<BufferedImage> list = new ArrayList<>();
        // 1. Try rendering PDF pages
        try (PDDocument document = PDDocument.load(new ByteArrayInputStream(bytes))) {
            PDFRenderer renderer = new PDFRenderer(document);
            int pageCount = Math.min(document.getNumberOfPages(), 3);
            for (int page = 0; page < pageCount; page++) {
                list.add(renderer.renderImageWithDPI(page, 300));
            }
            return list;
        } catch (Exception ignored) {}

        // 2. Try loading image formats (JPG, JPEG, PNG)
        try {
            BufferedImage img = ImageIO.read(new ByteArrayInputStream(bytes));
            if (img != null) {
                list.add(img);
            }
        } catch (Exception ignored) {}

        return list;
    }

    private String decodeQrCodeFromImage(BufferedImage image) {
        if (image == null) return null;
        try {
            LuminanceSource source = new BufferedImageLuminanceSource(image);
            BinaryBitmap bitmap = new BinaryBitmap(new HybridBinarizer(source));

            Map<DecodeHintType, Object> hints = new HashMap<>();
            hints.put(DecodeHintType.TRY_HARDER, Boolean.TRUE);
            hints.put(DecodeHintType.POSSIBLE_FORMATS, EnumSet.of(BarcodeFormat.QR_CODE));

            Result result = new MultiFormatReader().decode(bitmap, hints);
            return result.getText();
        } catch (NotFoundException e) {
            return null;
        } catch (Exception e) {
            log.debug("QR decode exception: {}", e.getMessage());
            return null;
        }
    }
}
