
package com.example.mentorlink.controller;

import com.example.mentorlink.dto.BookingDTO;
import com.example.mentorlink.service.BookingService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }


    @PostMapping
    public ResponseEntity<BookingDTO.Response> createBooking(
            Authentication authentication,
            @RequestBody BookingDTO.CreateRequest request) {

        Long studentId = bookingService.getStudentIdByEmail(
                authentication.getName());

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(bookingService.createBooking(studentId, request));
    }


    @GetMapping("/student/my")
    public ResponseEntity<List<BookingDTO.Response>> getStudentBookings(
            Authentication authentication) {

        Long studentId = bookingService.getStudentIdByEmail(
                authentication.getName());

        return ResponseEntity.ok(
                bookingService.getStudentBookings(studentId));
    }


    @GetMapping("/mentor/my")
    public ResponseEntity<List<BookingDTO.Response>> getMentorBookings(
            Authentication authentication) {

        Long mentorId = bookingService.getMentorIdByEmail(
                authentication.getName());

        return ResponseEntity.ok(
                bookingService.getMentorBookings(mentorId));
    }


    @PutMapping("/{bookingId}/accept")
    public ResponseEntity<BookingDTO.Response> acceptBooking(
            Authentication authentication,
            @PathVariable Long bookingId) {

        Long mentorId = bookingService.getMentorIdByEmail(
                authentication.getName());

        return ResponseEntity.ok(
                bookingService.acceptBooking(mentorId, bookingId));
    }


    @PutMapping("/{bookingId}/reject")
    public ResponseEntity<BookingDTO.Response> rejectBooking(
            Authentication authentication,
            @PathVariable Long bookingId) {

        Long mentorId = bookingService.getMentorIdByEmail(
                authentication.getName());

        return ResponseEntity.ok(
                bookingService.rejectBooking(mentorId, bookingId));
    }


    @PutMapping("/{bookingId}/cancel")
    public ResponseEntity<BookingDTO.Response> cancelBooking(
            Authentication authentication,
            @PathVariable Long bookingId) {

        Long studentId = bookingService.getStudentIdByEmail(
                authentication.getName());

        return ResponseEntity.ok(
                bookingService.cancelBooking(studentId, bookingId));
    }

    @PutMapping("/{bookingId}/mentor-cancel")
    public ResponseEntity<BookingDTO.Response> cancelBookingByMentor(
            Authentication authentication,
            @PathVariable Long bookingId) {

        Long mentorId = bookingService.getMentorIdByEmail(
                authentication.getName());

        return ResponseEntity.ok(
                bookingService.cancelBookingByMentor(mentorId, bookingId));
    }


    @PutMapping("/{bookingId}/meeting-link")
    public ResponseEntity<BookingDTO.Response> updateMeetingLink(
            Authentication authentication,
            @PathVariable Long bookingId,
            @RequestBody BookingDTO.MeetingLinkUpdateRequest request) {

        Long mentorId = bookingService.getMentorIdByEmail(
                authentication.getName());

        return ResponseEntity.ok(
                bookingService.updateMeetingLink(
                        mentorId, bookingId, request));
    }
}
