
package com.example.mentorlink.service;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;

@Service
public class CloudinaryService {

    private static final long MAX_FILE_SIZE = 5L * 1024 * 1024;

    private final Cloudinary cloudinary;

    public CloudinaryService(Cloudinary cloudinary) {
        this.cloudinary = cloudinary;
    }

    public String uploadMentorProfileImage(MultipartFile file) {
        return uploadImage(file, "mentorlink/profile-images");
    }

    public String uploadPaymentProof(MultipartFile file) {
        return uploadImage(file, "mentorlink/payment-proofs");
    }

    private String uploadImage(MultipartFile file, String folder) {

        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException(
                    "Please select an image to upload."
            );
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new IllegalArgumentException(
                    "Image size cannot exceed 5 MB."
            );
        }

        try {
            byte[] imageBytes = file.getBytes();

            System.out.println("File name: " + file.getOriginalFilename());
            System.out.println("File size: " + file.getSize());
            System.out.println("Content type: " + file.getContentType());

            // Validate actual image content
            if (!isAllowedImage(imageBytes)) {
                throw new IllegalArgumentException(
                        "Only JPEG, PNG, and WebP images are allowed."
                );
            }

            Map<?, ?> result = cloudinary.uploader().upload(
                    imageBytes,
                    ObjectUtils.asMap(
                            "resource_type", "image",
                            "folder", folder
                    )
            );

            Object secureUrl = result.get("secure_url");

            if (secureUrl == null) {
                throw new IllegalStateException(
                        "Cloudinary did not return a secure URL."
                );
            }

            return secureUrl.toString();

        } catch (IOException e) {
            throw new IllegalStateException(
                    "Failed to upload image to Cloudinary.",
                    e
            );
        }
    }

    private boolean isAllowedImage(byte[] bytes) {

        if (bytes == null || bytes.length < 12) {
            return false;
        }

        // JPEG signature: FF D8 FF
        boolean isJpeg =
                (bytes[0] & 0xFF) == 0xFF &&
                        (bytes[1] & 0xFF) == 0xD8 &&
                        (bytes[2] & 0xFF) == 0xFF;

        // PNG signature
        boolean isPng =
                (bytes[0] & 0xFF) == 0x89 &&
                        bytes[1] == 0x50 &&
                        bytes[2] == 0x4E &&
                        bytes[3] == 0x47 &&
                        bytes[4] == 0x0D &&
                        bytes[5] == 0x0A &&
                        bytes[6] == 0x1A &&
                        bytes[7] == 0x0A;

        // WebP signature: RIFF....WEBP
        boolean isWebp =
                bytes[0] == 'R' &&
                        bytes[1] == 'I' &&
                        bytes[2] == 'F' &&
                        bytes[3] == 'F' &&
                        bytes[8] == 'W' &&
                        bytes[9] == 'E' &&
                        bytes[10] == 'B' &&
                        bytes[11] == 'P';

        return isJpeg || isPng || isWebp;
    }
}
