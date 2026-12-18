
package com.example.mentorlink.service;

import com.example.mentorlink.dto.AdminDTO;
import com.example.mentorlink.dto.MentorDTO;
import com.example.mentorlink.dto.StudentDTO;
import com.example.mentorlink.entity.Booking;
import com.example.mentorlink.entity.Category;
import com.example.mentorlink.entity.Mentor;
import com.example.mentorlink.entity.Student;
import com.example.mentorlink.enums.BookingStatus;
import com.example.mentorlink.repository.AdminRepository;
import com.example.mentorlink.repository.BookingRepository;
import com.example.mentorlink.repository.CategoryRepository;
import com.example.mentorlink.repository.MentorRepository;
import com.example.mentorlink.repository.StudentRepository;

import jakarta.validation.Valid;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
@Transactional
public class AdminService {

    private final AdminRepository adminRepository;
    private final StudentRepository studentRepository;
    private final MentorRepository mentorRepository;
    private final CategoryRepository categoryRepository;
    private final BookingRepository bookingRepository;
    private final PasswordEncoder passwordEncoder;

    public AdminService(
            AdminRepository adminRepository,
            StudentRepository studentRepository,
            MentorRepository mentorRepository,
            CategoryRepository categoryRepository,
            BookingRepository bookingRepository,
            PasswordEncoder passwordEncoder) {

        this.adminRepository = adminRepository;
        this.studentRepository = studentRepository;
        this.mentorRepository = mentorRepository;
        this.categoryRepository = categoryRepository;
        this.bookingRepository = bookingRepository;
        this.passwordEncoder = passwordEncoder;
    }



    @Transactional(readOnly = true)
    public Map<String, Object> getDashboardStatistics() {

        Map<String, Object> statistics = new LinkedHashMap<>();

        statistics.put("totalStudents", studentRepository.count());
        statistics.put("totalMentors", mentorRepository.count());
        statistics.put("activeMentors", mentorRepository.countByActiveTrue());
        statistics.put("restrictedMentors", mentorRepository.countByActiveFalse());
        statistics.put("totalBookings", bookingRepository.count());

        Map<String, Long> bookingsByStatus = new LinkedHashMap<>();

        for (BookingStatus status : BookingStatus.values()) {
            bookingsByStatus.put(
                    status.name(),
                    bookingRepository.countByStatus(status)
            );
        }

        statistics.put("bookingsByStatus", bookingsByStatus);

        return statistics;
    }



    public MentorDTO.ProfileResponse createMentor(
            AdminDTO.@Valid MentorCreateRequest request) {

        String email = normalizeEmail(request.getEmail());

        if (emailAlreadyExists(email)) {
            throw new IllegalArgumentException(
                    "This email address is already in use."
            );
        }

        Category category = categoryRepository
                .findById(request.getCategoryId())
                .orElseThrow(() ->
                        new IllegalArgumentException("Category not found.")
                );

        Mentor mentor = new Mentor();

        mentor.setName(request.getName().trim());
        mentor.setEmail(email);
        mentor.setPassword(
                passwordEncoder.encode(request.getPassword())
        );
        mentor.setPhone(request.getPhone().trim());
        mentor.setBio(request.getBio());
        mentor.setExpertise(request.getExpertise());
        mentor.setEducationalQualifications(
                request.getEducationQualifications()
        );
        mentor.setWorkExperience(request.getWorkExperience());
        mentor.setCategory(category);
        mentor.setExperience(request.getExperience());
        mentor.setSessionFee(request.getSessionFee());
        mentor.setSessionDuration(request.getSessionDuration());
        mentor.setActive(true);

        Mentor savedMentor = mentorRepository.save(mentor);

        return convertToMentorResponse(savedMentor);
    }

    @Transactional(readOnly = true)
    public List<MentorDTO.ProfileResponse> getAllMentors() {

        return mentorRepository.findAll(Sort.by("id"))
                .stream()
                .map(this::convertToMentorResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public MentorDTO.ProfileResponse getMentorById(Long mentorId) {

        Mentor mentor = findMentorById(mentorId);

        return convertToMentorResponse(mentor);
    }

    public MentorDTO.ProfileResponse updateMentor(
            Long mentorId,
            MentorDTO.ProfileUpdateRequest request) {

        Mentor mentor = findMentorById(mentorId);

        mentor.setName(request.getName().trim());

        if (request.getEmail() != null
                && !request.getEmail().isBlank()) {

            String email = normalizeEmail(request.getEmail());

            if (!email.equalsIgnoreCase(mentor.getEmail())
                    && emailAlreadyExists(email)) {
                throw new IllegalArgumentException(
                        "This email address is already in use."
                );
            }

            mentor.setEmail(email);
        }

        if (request.getPhone() != null) {
            mentor.setPhone(request.getPhone());
        }

        if (request.getBio() != null) {
            mentor.setBio(request.getBio());
        }

        if (request.getExpertise() != null) {
            mentor.setExpertise(request.getExpertise());
        }

        if (request.getEducationQualifications() != null) {
            mentor.setEducationalQualifications(
                    request.getEducationQualifications()
            );
        }

        if (request.getWorkExperience() != null) {
            mentor.setWorkExperience(request.getWorkExperience());
        }

        if (request.getCategoryId() != null) {
            Category category = categoryRepository
                    .findById(request.getCategoryId())
                    .orElseThrow(() ->
                            new IllegalArgumentException(
                                    "Category not found."
                            )
                    );

            mentor.setCategory(category);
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

        Mentor updatedMentor = mentorRepository.save(mentor);

        return convertToMentorResponse(updatedMentor);
    }

    public MentorDTO.ProfileResponse restrictMentor(Long mentorId) {

        Mentor mentor = findMentorById(mentorId);

        if (!mentor.isActive()) {
            throw new IllegalStateException(
                    "This mentor account is already restricted."
            );
        }

        mentor.setActive(false);

        return convertToMentorResponse(
                mentorRepository.save(mentor)
        );
    }

    public MentorDTO.ProfileResponse reactivateMentor(Long mentorId) {

        Mentor mentor = findMentorById(mentorId);

        if (mentor.isActive()) {
            throw new IllegalStateException(
                    "This mentor account is already active."
            );
        }

        mentor.setActive(true);

        return convertToMentorResponse(
                mentorRepository.save(mentor)
        );
    }



    @Transactional(readOnly = true)
    public List<Booking> getMentorBookings(Long mentorId) {

        findMentorById(mentorId);

        return bookingRepository
                .findByMentorIdOrderByCreatedAtDesc(mentorId);
    }


    @Transactional(readOnly = true)
    public List<StudentDTO.ProfileResponse> getAllStudents() {

        return studentRepository.findAll(Sort.by("id"))
                .stream()
                .map(this::convertToStudentResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public StudentDTO.ProfileResponse getStudentById(Long studentId) {

        Student student = findStudentById(studentId);

        return convertToStudentResponse(student);
    }

    public StudentDTO.ProfileResponse updateStudent(
            Long studentId,
            StudentDTO.ProfileUpdateRequest request) {

        Student student = findStudentById(studentId);

        student.setName(request.getName().trim());

        if (request.getEmail() != null
                && !request.getEmail().isBlank()) {

            String email = normalizeEmail(request.getEmail());

            if (!email.equalsIgnoreCase(student.getEmail())
                    && emailAlreadyExists(email)) {
                throw new IllegalArgumentException(
                        "This email address is already in use."
                );
            }

            student.setEmail(email);
        }

        if (request.getPhone() != null) {
            student.setPhone(request.getPhone());
        }

        Student updatedStudent = studentRepository.save(student);

        return convertToStudentResponse(updatedStudent);
    }



    private Mentor findMentorById(Long mentorId) {

        return mentorRepository.findById(mentorId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Mentor not found.")
                );
    }

    private Student findStudentById(Long studentId) {

        return studentRepository.findById(studentId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Student not found.")
                );
    }

    private boolean emailAlreadyExists(String email) {

        return studentRepository.existsByEmail(email)
                || mentorRepository.existsByEmail(email)
                || adminRepository.existsByEmail(email);
    }

    private String normalizeEmail(String email) {

        return email.trim().toLowerCase(Locale.ROOT);
    }

    private MentorDTO.ProfileResponse convertToMentorResponse(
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
                mentor.getEducationalQualifications()
        );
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

    private StudentDTO.ProfileResponse convertToStudentResponse(
            Student student) {

        StudentDTO.ProfileResponse response =
                new StudentDTO.ProfileResponse();

        response.setId(student.getId());
        response.setName(student.getName());
        response.setEmail(student.getEmail());
        response.setPhone(student.getPhone());
        response.setActive(student.isActive());

        return response;
    }
}
