
package com.example.mentorlink.service;

import com.example.mentorlink.dto.BookingDTO;
import com.example.mentorlink.entity.Availability;
import com.example.mentorlink.entity.Booking;
import com.example.mentorlink.entity.Mentor;
import com.example.mentorlink.entity.Student;
import com.example.mentorlink.enums.BookingStatus;
import com.example.mentorlink.repository.AvailabilityRepository;
import com.example.mentorlink.repository.BookingRepository;
import com.example.mentorlink.repository.MentorRepository;
import com.example.mentorlink.repository.StudentRepository;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;


import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;


@Service
@Transactional
public class BookingService {

    private final BookingRepository bookingRepository;
    private final StudentRepository studentRepository;
    private final MentorRepository mentorRepository;
    private final AvailabilityRepository availabilityRepository;
    private final EmailService emailService;

    public BookingService(
            BookingRepository bookingRepository,
            StudentRepository studentRepository,
            MentorRepository mentorRepository,
            AvailabilityRepository availabilityRepository,
            EmailService emailService           ) {

        this.bookingRepository = bookingRepository;
        this.studentRepository = studentRepository;
        this.mentorRepository = mentorRepository;
        this.availabilityRepository = availabilityRepository;
        this.emailService=emailService;
    }

    public BookingDTO.Response createBooking(
            Long studentId,
            BookingDTO.CreateRequest request) {

        Student student = findActiveStudent(studentId);

        Availability availability = availabilityRepository
                .findById(request.getAvailabilityId())
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Availability slot not found."));

        Mentor mentor = availability.getMentor();

        if (mentor == null || !mentor.isActive()) {
            throw new IllegalStateException(
                    "This mentor is not available.");
        }

        if (!availability.isAvailable()) {
            throw new IllegalStateException(
                    "This availability slot is already booked.");
        }

        validateFutureSlot(availability);


        if (bookingRepository.existsByAvailabilityIdAndStatusIn(
                availability.getId(),
                List.of(
                        BookingStatus.PENDING,
                        BookingStatus.PAYMENT_PENDING,
                        BookingStatus.PAYMENT_SUBMITTED,
                        BookingStatus.ACCEPTED
                ))) {

            throw new IllegalStateException(
                    "An active booking already exists for this slot.");
        }

        Booking booking = new Booking();

        booking.setStudent(student);
        booking.setMentor(mentor);
        booking.setAvailability(availability);
        booking.setStatus(BookingStatus.PENDING);

        availability.setAvailable(false);

        Booking savedBooking = bookingRepository.save(booking);
        availabilityRepository.save(availability);


        String recipient = mentor.getEmail();

        Map<String, Object> variables = Map.of(
                "mentorName", mentor.getName(),
                "studentName", student.getName(),
                "bookingDate", availability.getDate(),
                "startTime", availability.getStartTime(),
                "endTime", availability.getEndTime(),
                "sessionFee", mentor.getSessionFee()
        );


        sendEmailAfterCommit(() -> emailService.sendEmail(
                recipient,
                "New Booking Request - MentorLink",
                "booking-created",
                variables
        ));

        return convertToResponse(savedBooking);
    }







    
    @Transactional(readOnly = true)
    public List<BookingDTO.Response> getStudentBookings(
            Long studentId) {

        findActiveStudent(studentId);

        return bookingRepository
                .findByStudentIdOrderByCreatedAtDesc(studentId)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }


    @Transactional(readOnly = true)
    public List<BookingDTO.Response> getMentorBookings(
            Long mentorId) {

        findActiveMentor(mentorId);

        return bookingRepository
                .findByMentorIdOrderByCreatedAtDesc(mentorId)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }



    public BookingDTO.Response acceptBooking(
            Long mentorId,
            Long bookingId) {

        Booking booking = findBookingForMentor(
                mentorId, bookingId);

        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new IllegalStateException(
                    "Only pending bookings can be accepted.");
        }

        booking.setStatus(BookingStatus.PAYMENT_PENDING);

        Booking savedBooking = bookingRepository.save(booking);

        Student student = booking.getStudent();
        Mentor mentor = booking.getMentor();
        Availability availability = booking.getAvailability();

        sendEmailAfterCommit(() -> emailService.sendEmail(
                student.getEmail(),
                "Your Booking Has Been Accepted - MentorLink",
                "booking-accepted",
                Map.of(
                        "studentName", student.getName(),
                        "mentorName", mentor.getName(),
                        "bookingDate", availability.getDate(),
                        "startTime", availability.getStartTime(),
                        "endTime", availability.getEndTime(),
                        "sessionFee", mentor.getSessionFee()
                )
        ));

        return convertToResponse(savedBooking);
    }



    public BookingDTO.Response rejectBooking(
            Long mentorId,
            Long bookingId) {

        Booking booking = findBookingForMentor(
                mentorId, bookingId);

        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new IllegalStateException(
                    "Only pending bookings can be rejected.");
        }

        booking.setStatus(BookingStatus.REJECTED);

        Availability availability = booking.getAvailability();
        availability.setAvailable(true);

        Booking savedBooking = bookingRepository.save(booking);
        availabilityRepository.save(availability);

        Student student = booking.getStudent();
        Mentor mentor = booking.getMentor();

        sendEmailAfterCommit(() -> emailService.sendEmail(
                student.getEmail(),
                "Booking Request Update - MentorLink",
                "booking-rejected",
                Map.of(
                        "studentName", student.getName(),
                        "mentorName", mentor.getName()
                )
        ));

        return convertToResponse(savedBooking);
    }


    // 6. Student cancels a booking
    public BookingDTO.Response cancelBooking(
            Long studentId,
            Long bookingId) {

        findActiveStudent(studentId);

        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Booking not found."));

        if (!booking.getStudent().getId().equals(studentId)) {
            throw new IllegalStateException(
                    "You cannot cancel another student's booking.");
        }

        BookingStatus status = booking.getStatus();

        if (status != BookingStatus.PENDING
                && status != BookingStatus.PAYMENT_PENDING) {

            throw new IllegalStateException(
                    "This booking cannot be cancelled at this stage.");
        }

        booking.setStatus(BookingStatus.CANCELLED);

        Availability availability = booking.getAvailability();
        availability.setAvailable(true);

        bookingRepository.save(booking);
        availabilityRepository.save(availability);

        return convertToResponse(booking);
    }


    public BookingDTO.Response cancelBookingByMentor(
            Long mentorId,
            Long bookingId) {

        Booking booking = findBookingForMentor(
                mentorId, bookingId);

        if (booking.getStatus() != BookingStatus.PAYMENT_PENDING) {
            throw new IllegalStateException(
                    "Mentors can only cancel bookings awaiting payment.");
        }

        booking.setStatus(BookingStatus.CANCELLED);

        Availability availability = booking.getAvailability();
        availability.setAvailable(true);

        bookingRepository.save(booking);
        availabilityRepository.save(availability);

        return convertToResponse(booking);
    }


    public BookingDTO.Response updateMeetingLink(
            Long mentorId,
            Long bookingId,
            BookingDTO.MeetingLinkUpdateRequest request) {

        Booking booking = findBookingForMentor(
                mentorId, bookingId);

        if (booking.getStatus() != BookingStatus.ACCEPTED) {
            throw new IllegalStateException(
                    "A meeting link can only be added to an accepted booking.");
        }

        if (request.getMeetingLink() == null
                || request.getMeetingLink().isBlank()) {
            throw new IllegalArgumentException(
                    "Meeting link cannot be empty.");
        }

        String meetingLink = request.getMeetingLink().trim();

        if (meetingLink.length() > 1000) {
            throw new IllegalArgumentException(
                    "Meeting link cannot exceed 1000 characters.");
        }

        booking.setMeetingLink(meetingLink);

        Booking savedBooking = bookingRepository.save(booking);

        Student student = booking.getStudent();
        Mentor mentor = booking.getMentor();
        Availability availability = booking.getAvailability();

        sendEmailAfterCommit(() -> emailService.sendEmail(
                student.getEmail(),
                "Your MentorLink Meeting Link Is Available",
                "meeting-link",
                Map.of(
                        "studentName", student.getName(),
                        "mentorName", mentor.getName(),
                        "bookingDate", availability.getDate(),
                        "startTime", availability.getStartTime(),
                        "meetingLink", meetingLink
                )
        ));

        return convertToResponse(savedBooking);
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


    private Booking findBookingForMentor(
            Long mentorId,
            Long bookingId) {

        findActiveMentor(mentorId);

        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Booking not found."));

        if (!booking.getMentor().getId().equals(mentorId)) {
            throw new IllegalStateException(
                    "You cannot manage another mentor's booking.");
        }

        return booking;
    }


    private void validateFutureSlot(Availability availability) {

        LocalDateTime slotStart = LocalDateTime.of(
                availability.getDate(),
                availability.getStartTime());

        if (!slotStart.isAfter(LocalDateTime.now())) {
            throw new IllegalStateException(
                    "You cannot book a slot that has already started.");
        }
    }


    private void sendEmailAfterCommit(Runnable emailTask) {

        System.out.println("EMAIL TASK REGISTERED");

        if (TransactionSynchronizationManager.isSynchronizationActive()) {

            TransactionSynchronizationManager.registerSynchronization(
                    new TransactionSynchronization() {

                        @Override
                        public void afterCommit() {

                            System.out.println(
                                    "DATABASE TRANSACTION COMMITTED"
                            );

                            emailTask.run();
                        }
                    }
            );

        } else {
            System.out.println(
                    "NO ACTIVE TRANSACTION SYNCHRONIZATION"
            );

            emailTask.run();
        }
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

    private BookingDTO.Response convertToResponse(
            Booking booking) {

        BookingDTO.Response response =
                new BookingDTO.Response();

        response.setId(booking.getId());

        response.setStudentId(booking.getStudent().getId());
        response.setStudentName(booking.getStudent().getName());
        response.setStudentEmail(booking.getStudent().getEmail());
        response.setStudentPhone(booking.getStudent().getPhone());

        response.setMentorId(booking.getMentor().getId());
        response.setMentorName(booking.getMentor().getName());
        response.setMentorProfileImageUrl(
                booking.getMentor().getProfileImageUrl());

        Availability availability = booking.getAvailability();

        response.setAvailabilityId(availability.getId());
        response.setDate(availability.getDate());
        response.setStartTime(availability.getStartTime());
        response.setEndTime(availability.getEndTime());

        response.setStatus(booking.getStatus());
        response.setMeetingLink(booking.getMeetingLink());
        response.setCreatedAt(booking.getCreatedAt());

        response.setSessionFee(
                booking.getMentor().getSessionFee());

        response.setSessionDuration(
                booking.getMentor().getSessionDuration());

        return response;
    }
}
