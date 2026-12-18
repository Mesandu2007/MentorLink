
package com.example.mentorlink.controller;

import com.example.mentorlink.dto.MentorDTO;
import com.example.mentorlink.service.MentorService;

import jakarta.validation.Valid;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;

import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;

@RestController
@RequestMapping("/api/mentors")
public class MentorController {

    private final MentorService mentorService;

    public MentorController(MentorService mentorService) {
        this.mentorService = mentorService;
    }


    @GetMapping
    public ResponseEntity<Page<MentorDTO.ProfileResponse>> getAllMentors(

            @RequestParam(required = false) String keyword,

            @RequestParam(required = false) Integer minExperience,

            @RequestParam(required = false) BigDecimal minFee,

            @RequestParam(required = false) BigDecimal maxFee,

            @RequestParam(defaultValue = "0") int page,

            @RequestParam(defaultValue = "12") int size) {

        if (page < 0 || size < 1 || size > 100) {
            throw new IllegalArgumentException(
                    "Invalid pagination parameters.");
        }

        Pageable pageable = PageRequest.of(page, size);

        boolean hasKeyword =
                keyword != null && !keyword.isBlank();

        boolean hasExperience = minExperience != null;

        boolean hasFee = minFee != null || maxFee != null;


        if ((minFee == null) != (maxFee == null)) {
            throw new IllegalArgumentException(
                    "Both minimum and maximum fees are required.");
        }


        int filterCount = (hasKeyword ? 1 : 0)
                + (hasExperience ? 1 : 0)
                + (hasFee ? 1 : 0);

        if (filterCount > 1) {
            throw new IllegalArgumentException(
                    "Use only one search or filter option at a time.");
        }

        if (hasKeyword) {

            return ResponseEntity.ok(
                    mentorService.searchMentors(
                            keyword.trim(), pageable));

        } else if (hasExperience) {

            if (minExperience < 0) {
                throw new IllegalArgumentException(
                        "Minimum experience cannot be negative.");
            }

            return ResponseEntity.ok(
                    mentorService.getMentorsByExperience(
                            minExperience, pageable));

        } else if (hasFee) {

            if (minFee.compareTo(BigDecimal.ZERO) < 0
                    || maxFee.compareTo(minFee) < 0) {

                throw new IllegalArgumentException(
                        "Invalid session fee range.");
            }

            return ResponseEntity.ok(
                    mentorService.getMentorsByFeeRange(
                            minFee, maxFee, pageable));
        }

        return ResponseEntity.ok(
                mentorService.getAllMentors(pageable));
    }


    @GetMapping("/{id}")
    public ResponseEntity<MentorDTO.ProfileResponse> getMentorById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                mentorService.getMentorById(id));
    }


    @GetMapping("/me")
    public ResponseEntity<MentorDTO.ProfileResponse> getMyProfile(
            Authentication authentication) {

        return ResponseEntity.ok(
                mentorService.getMyProfile(
                        authentication.getName()));
    }


    @PutMapping("/me")
    public ResponseEntity<MentorDTO.ProfileResponse> updateMyProfile(
            Authentication authentication,
            @Valid @RequestBody MentorDTO.ProfileUpdateRequest request) {

        return ResponseEntity.ok(
                mentorService.updateMyProfile(
                        authentication.getName(), request));
    }


    @PutMapping(
            value = "/me/profile-image",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<MentorDTO.ProfileResponse> updateProfileImage(
            Authentication authentication,
            @RequestPart("file") MultipartFile file) {

        return ResponseEntity.ok(
                mentorService.updateProfileImage(
                        authentication.getName(), file));
    }


    @GetMapping("/dashboard")
    public ResponseEntity<MentorDTO.DashboardResponse> getDashboard(
            Authentication authentication) {

        return ResponseEntity.ok(
                mentorService.getDashboard(
                        authentication.getName()));
    }
}
