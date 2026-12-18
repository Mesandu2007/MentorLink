
package com.example.mentorlink.dto;

import com.example.mentorlink.enums.BookingStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

public class BookingDTO {


    public static class CreateRequest {

        @NotNull(message = "Availability ID is required")
        @Positive(message = "Availability ID must be positive")
        private Long availabilityId;

        public CreateRequest() {
        }

        public Long getAvailabilityId() {
            return availabilityId;
        }

        public void setAvailabilityId(Long availabilityId) {
            this.availabilityId = availabilityId;
        }
    }


    public static class StudentSummary {

        private Long id;
        private String name;
        private String email;
        private String phone;

        public StudentSummary() {
        }

        public StudentSummary(
                Long id,
                String name,
                String email,
                String phone) {

            this.id = id;
            this.name = name;
            this.email = email;
            this.phone = phone;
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
    }


    public static class Response {

        private Long id;

        private Long studentId;
        private String studentName;
        private String studentEmail;
        private String studentPhone;

        private Long mentorId;
        private String mentorName;
        private String mentorProfileImageUrl;

        private Long availabilityId;
        private LocalDate date;
        private LocalTime startTime;
        private LocalTime endTime;

        private BookingStatus status;
        private String meetingLink;

        private BigDecimal sessionFee;
        private Integer sessionDuration;

        private LocalDateTime createdAt;

        public Response() {
        }

        public Long getId() {
            return id;
        }

        public void setId(Long id) {
            this.id = id;
        }

        public Long getStudentId() {
            return studentId;
        }

        public void setStudentId(Long studentId) {
            this.studentId = studentId;
        }

        public String getStudentName() {
            return studentName;
        }

        public void setStudentName(String studentName) {
            this.studentName = studentName;
        }

        public String getStudentEmail() {
            return studentEmail;
        }

        public void setStudentEmail(String studentEmail) {
            this.studentEmail = studentEmail;
        }

        public String getStudentPhone() {
            return studentPhone;
        }

        public void setStudentPhone(String studentPhone) {
            this.studentPhone = studentPhone;
        }

        public Long getMentorId() {
            return mentorId;
        }

        public void setMentorId(Long mentorId) {
            this.mentorId = mentorId;
        }

        public String getMentorName() {
            return mentorName;
        }

        public void setMentorName(String mentorName) {
            this.mentorName = mentorName;
        }

        public String getMentorProfileImageUrl() {
            return mentorProfileImageUrl;
        }

        public void setMentorProfileImageUrl(String mentorProfileImageUrl) {
            this.mentorProfileImageUrl = mentorProfileImageUrl;
        }

        public Long getAvailabilityId() {
            return availabilityId;
        }

        public void setAvailabilityId(Long availabilityId) {
            this.availabilityId = availabilityId;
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

        public String getMeetingLink() {
            return meetingLink;
        }

        public void setMeetingLink(String meetingLink) {
            this.meetingLink = meetingLink;
        }

        public BigDecimal getSessionFee() {
            return sessionFee;
        }

        public void setSessionFee(BigDecimal sessionFee) {
            this.sessionFee = sessionFee;
        }

        public Integer getSessionDuration() {
            return sessionDuration;
        }

        public void setSessionDuration(Integer sessionDuration) {
            this.sessionDuration = sessionDuration;
        }

        public LocalDateTime getCreatedAt() {
            return createdAt;
        }

        public void setCreatedAt(LocalDateTime createdAt) {
            this.createdAt = createdAt;
        }
    }


    public static class StatusUpdateRequest {

        @NotNull(message = "Booking status is required")
        private BookingStatus status;

        public StatusUpdateRequest() {
        }

        public BookingStatus getStatus() {
            return status;
        }

        public void setStatus(BookingStatus status) {
            this.status = status;
        }
    }


    public static class MeetingLinkUpdateRequest {

        @NotBlank(message = "Meeting link is required")
        @Size(max = 2048, message = "Meeting link is too long")
        private String meetingLink;

        public MeetingLinkUpdateRequest() {
        }

        public String getMeetingLink() {
            return meetingLink;
        }

        public void setMeetingLink(String meetingLink) {
            this.meetingLink = meetingLink;
        }
    }
}
