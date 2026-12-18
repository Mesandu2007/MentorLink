
package com.example.mentorlink.service;

import com.example.mentorlink.dto.MentorDTO;
import com.example.mentorlink.entity.Category;
import com.example.mentorlink.entity.Mentor;
import com.example.mentorlink.entity.Booking;
import com.example.mentorlink.entity.Availability;

import com.example.mentorlink.enums.BookingStatus;
import com.example.mentorlink.enums.PaymentStatus;

import com.example.mentorlink.repository.AdminRepository;
import com.example.mentorlink.repository.CategoryRepository;
import com.example.mentorlink.repository.MentorRepository;
import com.example.mentorlink.repository.StudentRepository;
import com.example.mentorlink.repository.BookingRepository;
import com.example.mentorlink.repository.PaymentRepository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;

@Service
@Transactional
public class MentorService {

    private final MentorRepository mentorRepository;
    private final StudentRepository studentRepository;
    private final AdminRepository adminRepository;
    private final CategoryRepository categoryRepository;
    private final CloudinaryService cloudinaryService;
    private final BookingRepository bookingRepository;
    private final PaymentRepository paymentRepository;

    public MentorService(
            MentorRepository mentorRepository,
            StudentRepository studentRepository,
            AdminRepository adminRepository,
            CategoryRepository categoryRepository,
            CloudinaryService cloudinaryService,
            BookingRepository bookingRepository,
            PaymentRepository paymentRepository) {

        this.mentorRepository = mentorRepository;
        this.studentRepository = studentRepository;
        this.adminRepository = adminRepository;
        this.categoryRepository = categoryRepository;
        this.cloudinaryService = cloudinaryService;
        this.bookingRepository = bookingRepository;
        this.paymentRepository = paymentRepository;
    }

    // Get all active mentors with pagination
    @Transactional(readOnly = true)
    public Page<MentorDTO.ProfileResponse> getAllMentors(
            Pageable pageable) {

        return mentorRepository.findByActiveTrue(pageable)
                .map(this::convertToProfileResponse);
    }

    // Search active mentors by name, expertise or bio
    @Transactional(readOnly = true)
    public Page<MentorDTO.ProfileResponse> searchMentors(
            String keyword,
            Pageable pageable) {

        return mentorRepository
                .findByActiveTrueAndNameContainingIgnoreCaseOrActiveTrueAndExpertiseContainingIgnoreCaseOrActiveTrueAndBioContainingIgnoreCase(
                        keyword,
                        keyword,
                        keyword,
                        pageable
                )
                .map(this::convertToProfileResponse);
    }

    // Filter active mentors by minimum experience
    @Transactional(readOnly = true)
    public Page<MentorDTO.ProfileResponse> getMentorsByExperience(
            Integer minYears,
            Pageable pageable) {

        return mentorRepository
                .findByActiveTrueAndExperienceGreaterThanEqualOrderByExperienceDesc(
                        minYears,
                        pageable
                )
                .map(this::convertToProfileResponse);
    }

    // Filter active mentors by session fee range
    @Transactional(readOnly = true)
    public Page<MentorDTO.ProfileResponse> getMentorsByFeeRange(
            BigDecimal minFee,
            BigDecimal maxFee,
            Pageable pageable) {

        return mentorRepository
                .findByActiveTrueAndSessionFeeBetweenOrderBySessionFeeAsc(
                        minFee,
                        maxFee,
                        pageable
                )
                .map(this::convertToProfileResponse);
    }

    // Get individual mentor profile
    @Transactional(readOnly = true)
    public MentorDTO.ProfileResponse getMentorById(Long id) {

        Mentor mentor = findMentorById(id);

        return convertToProfileResponse(mentor);
    }

    @Transactional(readOnly = true)
    public MentorDTO.ProfileResponse getMyProfile(String email) {

        Mentor mentor = findMentorByEmail(email);

        return convertToProfileResponse(mentor);
    }

    // Mentor dashboard
    @Transactional(readOnly = true)
    public MentorDTO.DashboardResponse getDashboard(String email) {

        Mentor mentor = findMentorByEmail(email);

        List<Booking> bookings =
                bookingRepository.findByMentorIdOrderByCreatedAtDesc(
                        mentor.getId());

        LocalDateTime now = LocalDateTime.now();

        long totalBookings = bookings.size();

        long pendingBookings = bookings.stream()
                .filter(booking ->
                        booking.getStatus() == BookingStatus.PENDING)
                .count();

        long upcomingSessions = bookings.stream()
                .filter(booking ->
                        booking.getStatus() == BookingStatus.ACCEPTED)
                .filter(booking -> {
                    Availability availability = booking.getAvailability();

                    if (availability == null) {
                        return false;
                    }

                    LocalDateTime sessionDateTime =
                            LocalDateTime.of(
                                    availability.getDate(),
                                    availability.getStartTime()
                            );

                    return sessionDateTime.isAfter(now);
                })
                .count();

        BigDecimal totalEarnings =
                paymentRepository.calculateMentorEarnings(
                        mentor.getId(),
                        PaymentStatus.VERIFIED
                );

        MentorDTO.DashboardResponse response =
                new MentorDTO.DashboardResponse();

        response.setMentorName(mentor.getName());
        response.setTotalBookings(totalBookings);
        response.setPendingBookings(pendingBookings);
        response.setUpcomingSessions(upcomingSessions);
        response.setTotalEarnings(totalEarnings);

        return response;
    }

    // Update mentor profile
    public MentorDTO.ProfileResponse updateMyProfile(
            String email,
            MentorDTO.ProfileUpdateRequest request) {

        Mentor mentor = findMentorByEmail(email);

        mentor.setName(request.getName().trim());

        if (request.getEmail() != null
                && !request.getEmail().isBlank()) {

            String normalizedEmail = normalizeEmail(request.getEmail());

            boolean sameEmail = normalizedEmail.equalsIgnoreCase(
                    mentor.getEmail());

            if (!sameEmail && emailAlreadyExists(normalizedEmail)) {
                throw new IllegalArgumentException(
                        "This email address is already in use.");
            }

            mentor.setEmail(normalizedEmail);
        }

        if (request.getPhone() != null) {
            mentor.setPhone(request.getPhone().trim());
        }

        if (request.getBio() != null) {
            mentor.setBio(request.getBio());
        }

        if (request.getExpertise() != null) {
            mentor.setExpertise(request.getExpertise());
        }

        if (request.getEducationQualifications() != null) {
            mentor.setEducationalQualifications(
                    request.getEducationQualifications());
        }

        if (request.getWorkExperience() != null) {
            mentor.setWorkExperience(request.getWorkExperience());
        }

        if (request.getExperience() != null) {
            mentor.setExperience(request.getExperience());
        }

        if (request.getSessionFee() != null) {
            mentor.setSessionFee(request.getSessionFee());
        }

        if (request.getSessionDuration() != null) {
            mentor.setSessionDuration(request.getSessionDuration());
        }

        if (request.getBankName() != null) {
            mentor.setBankName(request.getBankName().trim());
        }

        if (request.getAccountName() != null) {
            mentor.setAccountName(request.getAccountName().trim());
        }

        if (request.getAccountNumber() != null) {
            mentor.setAccountNumber(request.getAccountNumber().trim());
        }

        if (request.getCategoryId() != null) {

            Category category = categoryRepository
                    .findById(request.getCategoryId())
                    .orElseThrow(() -> new IllegalArgumentException(
                            "Category not found."));

            mentor.setCategory(category);
        }

        Mentor updatedMentor = mentorRepository.save(mentor);

        return convertToProfileResponse(updatedMentor);
    }

    // Update mentor profile image
    public MentorDTO.ProfileResponse updateProfileImage(
            String email,
            MultipartFile file) {

        Mentor mentor = findMentorByEmail(email);

        String imageUrl =
                cloudinaryService.uploadMentorProfileImage(file);

        mentor.setProfileImageUrl(imageUrl);

        Mentor updatedMentor = mentorRepository.save(mentor);

        return convertToProfileResponse(updatedMentor);
    }

    // Find mentor by ID
    private Mentor findMentorById(Long mentorId) {

        return mentorRepository.findById(mentorId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Mentor not found."));
    }


    private Mentor findMentorByEmail(String email) {

        String normalizedEmail = normalizeEmail(email);

        return mentorRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Mentor not found."));
    }

    
    private boolean emailAlreadyExists(String email) {

        return mentorRepository.existsByEmail(email)
                || studentRepository.existsByEmail(email)
                || adminRepository.existsByEmail(email);
    }

    // Normalize email
    private String normalizeEmail(String email) {

        return email.trim().toLowerCase(Locale.ROOT);
    }

    // Convert Mentor entity to ProfileResponse DTO
    private MentorDTO.ProfileResponse convertToProfileResponse(
            Mentor mentor) {

        MentorDTO.ProfileResponse response =
                new MentorDTO.ProfileResponse();

        response.setId(mentor.getId());
        response.setName(mentor.getName());
        response.setEmail(mentor.getEmail());
        response.setPhone(mentor.getPhone());
        response.setProfileImageUrl(mentor.getProfileImageUrl());
        response.setBio(mentor.getBio());
        response.setExpertise(mentor.getExpertise());

        response.setEducationQualifications(
                mentor.getEducationalQualifications());

        response.setWorkExperience(mentor.getWorkExperience());
        response.setExperience(mentor.getExperience());
        response.setSessionFee(mentor.getSessionFee());
        response.setSessionDuration(mentor.getSessionDuration());
        response.setActive(mentor.isActive());

        if (mentor.getCategory() != null) {
            response.setCategoryId(mentor.getCategory().getId());
            response.setCategoryName(mentor.getCategory().getName());
        }

        return response;
    }
}
