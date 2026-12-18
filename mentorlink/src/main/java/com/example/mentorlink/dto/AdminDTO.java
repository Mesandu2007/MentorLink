
package com.example.mentorlink.dto;

import com.example.mentorlink.enums.BookingStatus;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

public class AdminDTO {



    public static class DashboardResponse {

        private long totalStudents;
        private long totalMentors;
        private long totalBookings;
        private long pendingBookings;

        public DashboardResponse() {
        }

        public long getTotalStudents() {
            return totalStudents;
        }

        public void setTotalStudents(long totalStudents) {
            this.totalStudents = totalStudents;
        }

        public long getTotalMentors() {
            return totalMentors;
        }

        public void setTotalMentors(long totalMentors) {
            this.totalMentors = totalMentors;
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
    }

    // ==================== MENTOR MANAGEMENT ====================

    public static class MentorCreateRequest {

        @NotBlank(message = "Name is required")
        @Size(max = 100, message = "Name cannot exceed 100 characters")
        private String name;

        @NotBlank(message = "Email is required")
        @Email(message = "Enter a valid email address")
        @Size(max = 150, message = "Email cannot exceed 150 characters")
        private String email;

        @NotBlank(message = "Password is required")
        @Size(min = 8, message = "Password must contain at least 8 characters")
        private String password;

        private String phone;
        private String bio;

        @NotBlank(message = "Expertise is required")
        private String expertise;

        @NotNull(message = "Category ID is required")
        @Positive(message = "Category ID must be positive")
        private Long categoryId;

        @NotNull(message = "Experience is required")
        @Min(value = 0, message = "Experience cannot be negative")
        private Integer experience;

        @NotNull(message = "Session fee is required")
        @Positive(message = "Session fee must be greater than zero")
        private BigDecimal sessionFee;

        @NotNull(message = "Session duration is required")
        @Positive(message = "Session duration must be positive")
        private Integer sessionDuration;



        private String educationQualifications;
        private String workExperience;

        public MentorCreateRequest() {
        }

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }

        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }

        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }

        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }

        public String getBio() { return bio; }
        public void setBio(String bio) { this.bio = bio; }

        public String getExpertise() { return expertise; }
        public void setExpertise(String expertise) { this.expertise = expertise; }

        public Long getCategoryId() { return categoryId; }
        public void setCategoryId(Long categoryId) { this.categoryId = categoryId; }

        public Integer getExperience() { return experience; }
        public void setExperience(Integer experience) { this.experience = experience; }

        public BigDecimal getSessionFee() { return sessionFee; }
        public void setSessionFee(BigDecimal sessionFee) { this.sessionFee = sessionFee; }

        public Integer getSessionDuration() { return sessionDuration; }
        public void setSessionDuration(Integer sessionDuration) { this.sessionDuration = sessionDuration; }

        public String getEducationQualifications() {
            return educationQualifications;
        }

        public void setEducationQualifications(String educationQualifications) {
            this.educationQualifications = educationQualifications;
        }

        public String getWorkExperience() {
            return workExperience;
        }

        public void setWorkExperience(String workExperience) {
            this.workExperience = workExperience;
        }



    }

    public static class MentorUpdateRequest {

        @NotBlank(message = "Name is required")
        @Size(max = 100, message = "Name cannot exceed 100 characters")
        private String name;

        @Email(message = "Enter a valid email address")
        @Size(max = 150, message = "Email cannot exceed 150 characters")
        private String email;

        private String phone;
        private String bio;
        private String expertise;
        private Long categoryId;
        private Integer experience;
        private BigDecimal sessionFee;
        private Integer sessionDuration;
        private Boolean active;

        public MentorUpdateRequest() {
        }

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }

        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }

        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }

        public String getBio() { return bio; }
        public void setBio(String bio) { this.bio = bio; }

        public String getExpertise() { return expertise; }
        public void setExpertise(String expertise) { this.expertise = expertise; }

        public Long getCategoryId() { return categoryId; }
        public void setCategoryId(Long categoryId) { this.categoryId = categoryId; }

        public Integer getExperience() { return experience; }
        public void setExperience(Integer experience) { this.experience = experience; }

        public BigDecimal getSessionFee() { return sessionFee; }
        public void setSessionFee(BigDecimal sessionFee) { this.sessionFee = sessionFee; }

        public Integer getSessionDuration() { return sessionDuration; }
        public void setSessionDuration(Integer sessionDuration) { this.sessionDuration = sessionDuration; }

        public Boolean getActive() { return active; }
        public void setActive(Boolean active) { this.active = active; }
    }

    public static class MentorSummaryResponse {

        private Long id;
        private String name;
        private String email;
        private String phone;
        private String profileImageUrl;
        private String categoryName;
        private BigDecimal sessionFee;
        private boolean active;

        public MentorSummaryResponse() {
        }

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }

        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }

        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }

        public String getProfileImageUrl() { return profileImageUrl; }
        public void setProfileImageUrl(String profileImageUrl) { this.profileImageUrl = profileImageUrl; }

        public String getCategoryName() { return categoryName; }
        public void setCategoryName(String categoryName) { this.categoryName = categoryName; }

        public BigDecimal getSessionFee() { return sessionFee; }
        public void setSessionFee(BigDecimal sessionFee) { this.sessionFee = sessionFee; }

        public boolean getIsActive() { return active; }
        public void setActive(boolean active) { this.active = active; }
    }

    // ==================== STUDENT MANAGEMENT ====================

    public static class StudentSummaryResponse {

        private Long id;
        private String name;
        private String email;
        private String phone;
        private boolean active;

        public StudentSummaryResponse() {
        }

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }

        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }

        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }

        public boolean isActive() { return active; }
        public void setActive(boolean active) { this.active = active; }
    }

    public static class StudentUpdateRequest {

        @NotBlank(message = "Name is required")
        @Size(max = 100, message = "Name cannot exceed 100 characters")
        private String name;

        @Email(message = "Enter a valid email address")
        @Size(max = 150, message = "Email cannot exceed 150 characters")
        private String email;

        private String phone;

        public StudentUpdateRequest() {
        }

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }

        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }

        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }
    }



    public static class BookingSummaryResponse {

        private Long id;
        private Long studentId;
        private String studentName;
        private Long mentorId;
        private String mentorName;
        private LocalDate date;
        private LocalTime startTime;
        private LocalTime endTime;
        private BigDecimal sessionFee;
        private BookingStatus status;
        private LocalDateTime createdAt;

        public BookingSummaryResponse() {
        }

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }

        public Long getStudentId() { return studentId; }
        public void setStudentId(Long studentId) { this.studentId = studentId; }

        public String getStudentName() { return studentName; }
        public void setStudentName(String studentName) { this.studentName = studentName; }

        public Long getMentorId() { return mentorId; }
        public void setMentorId(Long mentorId) { this.mentorId = mentorId; }

        public String getMentorName() { return mentorName; }
        public void setMentorName(String mentorName) { this.mentorName = mentorName; }

        public LocalDate getDate() { return date; }
        public void setDate(LocalDate date) { this.date = date; }

        public LocalTime getStartTime() { return startTime; }
        public void setStartTime(LocalTime startTime) { this.startTime = startTime; }

        public LocalTime getEndTime() { return endTime; }
        public void setEndTime(LocalTime endTime) { this.endTime = endTime; }

        public BigDecimal getSessionFee() { return sessionFee; }
        public void setSessionFee(BigDecimal sessionFee) { this.sessionFee = sessionFee; }

        public BookingStatus getStatus() { return status; }
        public void setStatus(BookingStatus status) { this.status = status; }

        public LocalDateTime getCreatedAt() { return createdAt; }
        public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    }
}
