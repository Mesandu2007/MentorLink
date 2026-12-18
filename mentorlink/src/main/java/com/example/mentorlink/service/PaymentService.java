
package com.example.mentorlink.service;

import com.example.mentorlink.dto.PaymentDTO;
import com.example.mentorlink.entity.Availability;
import com.example.mentorlink.entity.Booking;
import com.example.mentorlink.entity.Mentor;
import com.example.mentorlink.entity.Payment;
import com.example.mentorlink.entity.Student;
import com.example.mentorlink.enums.BookingStatus;
import com.example.mentorlink.enums.PaymentStatus;
import com.example.mentorlink.repository.AvailabilityRepository;
import com.example.mentorlink.repository.BookingRepository;
import com.example.mentorlink.repository.MentorRepository;
import com.example.mentorlink.repository.PaymentRepository;
import com.example.mentorlink.repository.StudentRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;

@Service
@Transactional
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final BookingRepository bookingRepository;
    private final StudentRepository studentRepository;
    private final MentorRepository mentorRepository;
    private final AvailabilityRepository availabilityRepository;
    private final CloudinaryService cloudinaryService;

    public PaymentService(
            PaymentRepository paymentRepository,
            BookingRepository bookingRepository,
            StudentRepository studentRepository,
            MentorRepository mentorRepository,
            AvailabilityRepository availabilityRepository,
            CloudinaryService cloudinaryService) {

        this.paymentRepository = paymentRepository;
        this.bookingRepository = bookingRepository;
        this.studentRepository = studentRepository;
        this.mentorRepository = mentorRepository;
        this.availabilityRepository = availabilityRepository;
        this.cloudinaryService = cloudinaryService;
    }


    public PaymentDTO.Response submitPayment(
            Long studentId,
            Long bookingId,
            PaymentDTO.SubmitRequest request,
            MultipartFile paymentProofFile) {

        Student student = findActiveStudent(studentId);

        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Booking not found."));

        if (!booking.getStudent().getId().equals(student.getId())) {
            throw new IllegalStateException(
                    "You cannot submit payment for another student's booking.");
        }


        if (booking.getStatus() != BookingStatus.PAYMENT_PENDING) {
            throw new IllegalStateException(
                    "Payment can only be submitted for a booking awaiting payment.");
        }

        if (request == null
                || request.getPaymentReference() == null
                || request.getPaymentReference().isBlank()) {

            throw new IllegalArgumentException(
                    "Payment reference is required.");
        }

        if (paymentProofFile == null || paymentProofFile.isEmpty()) {
            throw new IllegalArgumentException(
                    "Payment proof file is required.");
        }

        Payment payment = paymentRepository.findByBookingId(bookingId)
                .orElseGet(Payment::new);

        if (payment.getId() != null
                && payment.getStatus() == PaymentStatus.VERIFIED) {

            throw new IllegalStateException(
                    "Verified payments cannot be resubmitted.");
        }

        if (payment.getId() != null
                && payment.getStatus() == PaymentStatus.SUBMITTED) {

            throw new IllegalStateException(
                    "Payment has already been submitted and is awaiting verification.");
        }


        String paymentProofUrl =
                cloudinaryService.uploadPaymentProof(paymentProofFile);

        if (paymentProofUrl == null || paymentProofUrl.length() > 500) {
            throw new IllegalStateException(
                    "Invalid payment proof URL.");
        }

        payment.setBooking(booking);
        payment.setAmount(booking.getMentor().getSessionFee());

        payment.setPaymentReference(
                request.getPaymentReference().trim());

        payment.setPaymentProofUrl(paymentProofUrl);
        payment.setStatus(PaymentStatus.SUBMITTED);
        payment.setSubmittedAt(LocalDateTime.now());

        booking.setStatus(BookingStatus.PAYMENT_SUBMITTED);

        Payment savedPayment = paymentRepository.save(payment);
        bookingRepository.save(booking);

        return convertToResponse(savedPayment);
    }


    @Transactional(readOnly = true)
    public PaymentDTO.Response getStudentPayment(
            Long studentId,
            Long bookingId) {

        findActiveStudent(studentId);

        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Booking not found."));

        if (!booking.getStudent().getId().equals(studentId)) {
            throw new IllegalStateException(
                    "You cannot view another student's payment.");
        }

        Payment payment = paymentRepository.findByBookingId(bookingId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Payment not found for this booking."));

        return convertToResponse(payment);
    }


    @Transactional(readOnly = true)
    public PaymentDTO.Response getMentorPayment(
            Long mentorId,
            Long bookingId) {

        findActiveMentor(mentorId);

        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Booking not found."));

        if (!booking.getMentor().getId().equals(mentorId)) {
            throw new IllegalStateException(
                    "You cannot view another mentor's payment.");
        }

        Payment payment = paymentRepository.findByBookingId(bookingId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Payment has not been submitted yet."));

        return convertToResponse(payment);
    }


    public PaymentDTO.Response verifyPayment(
            Long mentorId,
            Long bookingId) {

        findActiveMentor(mentorId);

        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Booking not found."));

        if (!booking.getMentor().getId().equals(mentorId)) {
            throw new IllegalStateException(
                    "You cannot verify another mentor's payment.");
        }

        Payment payment = paymentRepository.findByBookingId(bookingId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Payment not found."));

        if (payment.getStatus() != PaymentStatus.SUBMITTED) {
            throw new IllegalStateException(
                    "Only submitted payments can be verified.");
        }

        if (booking.getStatus() != BookingStatus.PAYMENT_SUBMITTED) {
            throw new IllegalStateException(
                    "The booking is not awaiting payment verification.");
        }


        payment.setStatus(PaymentStatus.VERIFIED);
        booking.setStatus(BookingStatus.ACCEPTED);

        Payment savedPayment = paymentRepository.save(payment);
        bookingRepository.save(booking);

        return convertToResponse(savedPayment);
    }


    public PaymentDTO.Response rejectPayment(
            Long mentorId,
            Long bookingId) {

        findActiveMentor(mentorId);

        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Booking not found."));

        if (!booking.getMentor().getId().equals(mentorId)) {
            throw new IllegalStateException(
                    "You cannot reject another mentor's payment.");
        }

        Payment payment = paymentRepository.findByBookingId(bookingId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Payment not found."));

        if (payment.getStatus() != PaymentStatus.SUBMITTED) {
            throw new IllegalStateException(
                    "Only submitted payments can be rejected.");
        }

        if (booking.getStatus() != BookingStatus.PAYMENT_SUBMITTED) {
            throw new IllegalStateException(
                    "The booking is not awaiting payment verification.");
        }


        payment.setStatus(PaymentStatus.REJECTED);


        booking.setStatus(BookingStatus.CANCELLED);


        Availability availability = booking.getAvailability();
        availability.setAvailable(true);

        Payment savedPayment = paymentRepository.save(payment);
        bookingRepository.save(booking);
        availabilityRepository.save(availability);

        return convertToResponse(savedPayment);
    }


    @Transactional(readOnly = true)
    public PaymentDTO.BankDetailsResponse getMentorBankDetails(
            Long studentId,
            Long bookingId) {

        findActiveStudent(studentId);

        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Booking not found."));

        if (!booking.getStudent().getId().equals(studentId)) {
            throw new IllegalStateException(
                    "You cannot view bank details for another student's booking.");
        }

        if (booking.getStatus() != BookingStatus.PAYMENT_PENDING
                && booking.getStatus() != BookingStatus.PAYMENT_SUBMITTED) {

            throw new IllegalStateException(
                    "Bank details are not available for this booking.");
        }

        Mentor mentor = booking.getMentor();

        if (mentor.getBankName() == null || mentor.getBankName().isBlank()
                || mentor.getAccountName() == null || mentor.getAccountName().isBlank()
                || mentor.getAccountNumber() == null || mentor.getAccountNumber().isBlank()) {

            throw new IllegalStateException(
                    "The mentor has not completed their bank details.");
        }

        PaymentDTO.BankDetailsResponse response =
                new PaymentDTO.BankDetailsResponse();

        response.setBankName(mentor.getBankName());
        response.setAccountName(mentor.getAccountName());
        response.setAccountNumber(mentor.getAccountNumber());

        return response;
    }


    private Student findActiveStudent(Long studentId) {

        Student student = studentRepository.findById(studentId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Student not found."));

        if (!student.isActive()) {
            throw new IllegalStateException(
                    "This student account is inactive.");
        }

        return student;
    }


    private Mentor findActiveMentor(Long mentorId) {

        Mentor mentor = mentorRepository.findById(mentorId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Mentor not found."));

        if (!mentor.isActive()) {
            throw new IllegalStateException(
                    "This mentor account is inactive.");
        }

        return mentor;
    }

    public Long getStudentIdByEmail(String email) {

        Student student = studentRepository.findByEmail(email)
                .orElseThrow(() ->
                        new IllegalArgumentException("Student not found."));

        return student.getId();
    }

    public Long getMentorIdByEmail(String email) {

        Mentor mentor = mentorRepository.findByEmail(email)
                .orElseThrow(() ->
                        new IllegalArgumentException("Mentor not found."));

        return mentor.getId();
    }



    private PaymentDTO.Response convertToResponse(Payment payment) {

        PaymentDTO.Response response = new PaymentDTO.Response();

        response.setId(payment.getId());
        response.setBookingId(payment.getBooking().getId());

        response.setStudentName(
                payment.getBooking().getStudent().getName());

        response.setMentorName(
                payment.getBooking().getMentor().getName());

        response.setAmount(payment.getAmount());
        response.setPaymentReference(payment.getPaymentReference());
        response.setPaymentProofUrl(payment.getPaymentProofUrl());
        response.setStatus(payment.getStatus());
        response.setSubmittedAt(payment.getSubmittedAt());

        return response;
    }
}
