
package com.example.mentorlink.service;

import com.example.mentorlink.dto.StudentDTO;
import com.example.mentorlink.entity.Booking;
import com.example.mentorlink.entity.Payment;
import com.example.mentorlink.entity.Student;
import com.example.mentorlink.enums.BookingStatus;
import com.example.mentorlink.enums.PaymentStatus;
import com.example.mentorlink.repository.AdminRepository;
import com.example.mentorlink.repository.BookingRepository;
import com.example.mentorlink.repository.MentorRepository;
import com.example.mentorlink.repository.PaymentRepository;
import com.example.mentorlink.repository.StudentRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;

@Service
public class StudentService {

    private final StudentRepository studentRepository;
    private final MentorRepository mentorRepository;
    private final AdminRepository adminRepository;
    private final BookingRepository bookingRepository;
    private final PaymentRepository paymentRepository;

    public StudentService(
            StudentRepository studentRepository,
            MentorRepository mentorRepository,
            AdminRepository adminRepository,
            BookingRepository bookingRepository,
            PaymentRepository paymentRepository) {

        this.studentRepository = studentRepository;
        this.mentorRepository = mentorRepository;
        this.adminRepository = adminRepository;
        this.bookingRepository = bookingRepository;
        this.paymentRepository = paymentRepository;
    }

    
    @Transactional(readOnly = true)
    public StudentDTO.ProfileResponse getMyProfile(String email) {

        Student student = findStudentByEmail(email);

        return convertToProfileResponse(student);
    }

    
    @Transactional
    public StudentDTO.ProfileResponse updateMyProfile(
            String email,
            StudentDTO.ProfileUpdateRequest request) {

        Student student = findStudentByEmail(email);

        student.setName(request.getName().trim());

        if (request.getEmail() != null
                && !request.getEmail().isBlank()) {

            String normalizedEmail = request.getEmail()
                    .trim()
                    .toLowerCase(Locale.ROOT);

            boolean sameEmail = student.getEmail()
                    .equalsIgnoreCase(normalizedEmail);

            if (!sameEmail && emailAlreadyExists(normalizedEmail)) {
                throw new IllegalArgumentException(
                        "An account with this email already exists");
            }

            student.setEmail(normalizedEmail);
        }

        if (request.getPhone() != null) {
            student.setPhone(request.getPhone().trim());
        }

        Student updatedStudent = studentRepository.save(student);

        return convertToProfileResponse(updatedStudent);
    }

    
    @Transactional(readOnly = true)
    public StudentDTO.DashboardResponse getStudentDashboard(
            String email) {

        Student student = findStudentByEmail(email);

        Long studentId = student.getId();

        List<Booking> bookings =
                bookingRepository.findByStudentIdOrderByCreatedAtDesc(
                        studentId);

        LocalDateTime now = LocalDateTime.now();

        
        long totalBookings = bookings.size();

        long pendingBookings = bookings.stream()
                .filter(booking ->
                        booking.getStatus() == BookingStatus.PENDING)
                .count();

        long paymentPendingBookings = bookings.stream()
                .filter(booking ->
                        booking.getStatus() == BookingStatus.PAYMENT_PENDING)
                .count();

        long paymentSubmittedBookings = bookings.stream()
                .filter(booking ->
                        booking.getStatus() == BookingStatus.PAYMENT_SUBMITTED)
                .count();

        
        List<Booking> upcoming = bookings.stream()
                .filter(booking ->
                        booking.getStatus() == BookingStatus.ACCEPTED)
                .filter(booking -> {
                    LocalDateTime sessionDateTime =
                            LocalDateTime.of(
                                    booking.getAvailability().getDate(),
                                    booking.getAvailability().getStartTime()
                            );

                    return sessionDateTime.isAfter(now);
                })
                .sorted(
                        Comparator.comparing(
                                (Booking booking) ->
                                        booking.getAvailability().getDate()
                        ).thenComparing(
                                booking ->
                                        booking.getAvailability().getStartTime()
                        )
                )
                .toList();

        
        BigDecimal totalPayments =
                paymentRepository.calculateStudentPayments(
                        studentId,
                        PaymentStatus.VERIFIED
                );

        
        StudentDTO.DashboardResponse response =
                new StudentDTO.DashboardResponse();

        response.setStudentName(student.getName());

        response.setTotalBookings(totalBookings);
        response.setPendingBookings(pendingBookings);
        response.setPaymentPendingBookings(paymentPendingBookings);
        response.setPaymentSubmittedBookings(paymentSubmittedBookings);

        response.setUpcomingSessions(upcoming.size());

        response.setTotalPayments(totalPayments);

        // Latest five bookings
        response.setRecentBookings(
                bookings.stream()
                        .limit(5)
                        .map(this::convertToBookingSummary)
                        .toList()
        );

        // Next five upcoming sessions
        response.setUpcomingBookings(
                upcoming.stream()
                        .limit(5)
                        .map(this::convertToBookingSummary)
                        .toList()
        );

        return response;
    }

    private Student findStudentByEmail(String email) {

        String normalizedEmail = email.trim()
                .toLowerCase(Locale.ROOT);

        return studentRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Student not found with email: " + normalizedEmail));
    }

    private boolean emailAlreadyExists(String email) {

        return studentRepository.existsByEmail(email)
                || mentorRepository.existsByEmail(email)
                || adminRepository.existsByEmail(email);
    }

    private StudentDTO.ProfileResponse convertToProfileResponse(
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

    private StudentDTO.BookingSummary convertToBookingSummary(
            Booking booking) {

        StudentDTO.BookingSummary response =
                new StudentDTO.BookingSummary();

        response.setBookingId(booking.getId());
        response.setMentorName(booking.getMentor().getName());

        response.setDate(booking.getAvailability().getDate());
        response.setStartTime(booking.getAvailability().getStartTime());
        response.setEndTime(booking.getAvailability().getEndTime());

        response.setStatus(booking.getStatus());
        response.setMeetingLink(booking.getMeetingLink());
        response.setCreatedAt(booking.getCreatedAt());

        Payment payment = booking.getPayment();

        if (payment != null) {
            response.setPaymentStatus(payment.getStatus());
            response.setAmount(payment.getAmount());
        }

        return response;
    }
}
