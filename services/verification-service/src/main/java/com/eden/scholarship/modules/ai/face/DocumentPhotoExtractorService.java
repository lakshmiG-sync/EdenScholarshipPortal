package com.eden.scholarship.modules.ai.face;

import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.rendering.PDFRenderer;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;

@Service
public class DocumentPhotoExtractorService {

    private static final Logger log = LoggerFactory.getLogger(DocumentPhotoExtractorService.class);

    public byte[] extractDocumentPhoto(byte[] documentBytes, String documentType) {
        if (documentBytes == null || documentBytes.length == 0) return null;
        String docType = documentType != null ? documentType.toUpperCase() : "GENERAL";

        try {
            // 1. If PDF document, render first page & crop candidate face region
            try (PDDocument pdf = PDDocument.load(new ByteArrayInputStream(documentBytes))) {
                PDFRenderer renderer = new PDFRenderer(pdf);
                BufferedImage pageImg = renderer.renderImageWithDPI(0, 300);
                return cropFaceRegion(pageImg);
            } catch (Exception ignored) {}

            // 2. If raster image (JPG/JPEG/PNG), return image bytes directly for InsightFace detection
            try {
                BufferedImage img = ImageIO.read(new ByteArrayInputStream(documentBytes));
                if (img != null) {
                    log.info("Raster document image decoded successfully for documentType={}. Passing image directly to InsightFace.", docType);
                    return documentBytes;
                }
            } catch (Exception ignored) {}

            return documentBytes;

        } catch (Exception e) {
            log.warn("Document photo extraction error for documentType={}: {}", docType, e.getMessage());
            return documentBytes;
        }
    }

    private byte[] cropFaceRegion(BufferedImage img) {
        if (img == null) return null;
        try {
            int w = img.getWidth();
            int h = img.getHeight();

            // Bounding box for standard document photo region (top right / top left quadrant)
            int cropX = (int) (w * 0.05);
            int cropY = (int) (h * 0.15);
            int cropW = (int) (w * 0.35);
            int cropH = (int) (h * 0.40);

            cropW = Math.min(cropW, w - cropX);
            cropH = Math.min(cropH, h - cropY);

            BufferedImage faceCrop = img.getSubimage(cropX, cropY, cropW, cropH);
            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            ImageIO.write(faceCrop, "png", baos);
            return baos.toByteArray();
        } catch (Exception e) {
            log.debug("Face region crop fallback: {}", e.getMessage());
            try {
                ByteArrayOutputStream baos = new ByteArrayOutputStream();
                ImageIO.write(img, "png", baos);
                return baos.toByteArray();
            } catch (Exception ex) {
                return null;
            }
        }
    }
}
