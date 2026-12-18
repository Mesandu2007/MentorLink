
package com.example.mentorlink.dto;

import com.example.mentorlink.enums.BookingStatus;
import com.example.mentorlink.enums.PaymentStatus;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

public class StudentDTO {

    public static class ProfileResponse {

        private Long id;
        private String name;
        private String email;
        private String phone;
        private boolean active;

        public ProfileResponse() {
        }

        public ProfileResponse(
                Long id,
                String name,
                String email,
                String phone,
                boolean active) {

            this.id = id;
            this.name = name;
            this.email = email;
            this.phone = phone;
            this.active = active;
        }

        public Long getId() {
            return id;
        }

        public void setId(Long id) {
            this.id = id;
        }

        public String getName() {
            return name;
        }

        public void setName(String name) {
            this.name = name;
        }

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }

        public String getPhone() {
            return phone;
        }

        public void setPhone(String phone) {
            this.phone = phone;
        }

        public boolean isActive() {
            return active;
        }

        public void setActive(boolean active) {
            this.active = active;
        }
    }

    public static class ProfileUpdateRequest {

        @NotBlank(message = "Name is required")
        @Size(max = 100, message = "Name cannot exceed 100 characters")
        private String name;

        @Email(message = "Enter a valid email address")
        @Size(max = 150, message = "Email cannot exceed 150 characters")
        private String email;

        @Size(max = 20, message = "Phone cannot exceed 20 characters")
        private String phone;

        public ProfileUpdateRequest() {
        }

        public String getName() {
            return name;
        }

        public void setName(String name) {
            this.name = name;
        }

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }

        public String getPhone() {
            return phone;
        }

        public void setPhone(String phone) {
            this.phone = phone;
        }
    }

    // Student dashboard response
    public static class DashboardResponse {

        private String studentName;

        private long totalBookings;
        private long pendingBookings;
        private long paymentPendingBookings;
        private long paymentSubmittedBookings;
        private long upcomingSessions;

        private BigDecimal totalPayments;

        private List<BookingSummary> recentBookings;
        private List<BookingSummary> upcomingBookings;

        public DashboardResponse() {
        }

        public String getStudentName() {
            return studentName;
        }

        public void setStudentName(String studentName) {
            this.studentName = studentName;
        }

        public long getTotalBookings() {
            return totalBookings;
        }

        public void setTotalBookings(long totalBookings) {
            this.totalBookings = totalBookings;
        }

        public long getPendingBookings() {
            return pendingBookings;
        }

        public void setPendingBookings(long pendingBookings) {
            this.pendingBookings = pendingBookings;
        }

        public long getPaymentPendingBookings() {
            return paymentPendingBookings;
        }

        public void setPaymentPendingBookings(long paymentPendingBookings) {
            this.paymentPendingBookings = paymentPendingBookings;
        }

        public long getPaymentSubmittedBookings() {
            return paymentSubmittedBookings;
        }

        public void setPaymentSubmittedBookings(long paymentSubmittedBookings) {
            this.paymentSubmittedBookings = paymentSubmittedBookings;
        }

        public long getUpcomingSessions() {
            return upcomingSessions;
        }

        public void setUpcomingSessions(long upcomingSessions) {
            this.upcomingSessions = upcomingSessions;
        }

        public BigDecimal getTotalPayments() {
            return totalPayments;
        }

        public void setTotalPayments(BigDecimal totalPayments) {
            this.totalPayments = totalPayments;
        }

        public List<BookingSummary> getRecentBookings() {
            return recentBookings;
        }

        public void setRecentBookings(List<BookingSummary> recentBookings) {
            this.recentBookings = recentBookings;
        }

        public List<BookingSummary> getUpcomingBookings() {
            return upcomingBookings;
        }

        public void setUpcomingBookings(List<BookingSummary> upcomingBookings) {
            this.upcomingBookings = upcomingBookings;
        }
    }

    // Individual booking information displayed on dashboard
    public static class BookingSummary {

        private Long bookingId;
        private String mentorName;

        private LocalDate date;
        private LocalTime startTime;
        private LocalTime endTime;

        private BookingStatus status;
        private PaymentStatus paymentStatus;

        private BigDecimal amount;

        private String meetingLink;
        private LocalDateTime createdAt;

        public BookingSummary() {
        }

        public Long getBookingId() {
            return bookingId;
        }

        public void setBookingId(Long bookingId) {
            this.bookingId = bookingId;
        }

        public String getMentorName() {
            return mentorName;
        }

        public void setMentorName(String mentorName) {
            this.mentorName = mentorName;
        }

        public LocalDate getDate() {
            return date;
        }

        public void setDate(LocalDate date) {
            this.date = date;
        }

        public LocalTime getStartTime() {
            return startTime;
        }

        public void setStartTime(LocalTime startTime) {
            this.startTime = startTime;
        }

        public LocalTime getEndTime() {
            return endTime;
        }

        public void setEndTime(LocalTime endTime) {
            this.endTime = endTime;
        }

        public BookingStatus getStatus() {
            return status;
        }

        public void setStatus(BookingStatus status) {
            this.status = status;
        }

        public PaymentStatus getPaymentStatus() {
            return paymentStatus;
        }

        public void setPaymentStatus(PaymentStatus paymentStatus) {
            this.paymentStatus = paymentStatus;
        }

        public BigDecimal getAmount() {
            return amount;
        }

        public void setAmount(BigDecimal amount) {
            this.amount = amount;
        }

        public String getMeetingLink() {
            return meetingLink;
        }

        public void setMeetingLink(String meetingLink) {
            this.meetingLink = meetingLink;
        }

        public LocalDateTime getCreatedAt() {
            return createdAt;
        }

        public void setCreatedAt(LocalDateTime createdAt) {
            this.createdAt = createdAt;
        }
    }
}
